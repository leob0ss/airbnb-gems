import { ENV } from "../_core/env.js";

const SESSION_ID_RE = /^cs_(?:live|test)_[A-Za-z0-9]+$/;
const VISITOR_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const CUSTOMER_ID_RE = /^cus_[A-Za-z0-9]+$/;
const DISTINCT_ID_KEY = "posthog_person_distinct_id";

export type StripeLinkResult =
  | "linked"
  | "skipped"
  | "failed";

type StripeSession = {
  payment_status?: string;
  client_reference_id?: string | null;
  customer?: string | { id?: string } | null;
};

function customerId(customer: StripeSession["customer"]): string | null {
  if (typeof customer === "string" && CUSTOMER_ID_RE.test(customer)) {
    return customer;
  }
  if (customer && typeof customer === "object" && typeof customer.id === "string") {
    return CUSTOMER_ID_RE.test(customer.id) ? customer.id : null;
  }
  return null;
}

async function stripeForm(
  path: string,
  init: { method: "GET" | "POST"; body?: URLSearchParams },
): Promise<Record<string, unknown>> {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${ENV.stripeSecretKey}`,
      ...(init.body
        ? { "Content-Type": "application/x-www-form-urlencoded" }
        : {}),
    },
    body: init.body,
  });
  const payload = (await response.json()) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof payload.error === "object" &&
      payload.error &&
      "message" in payload.error &&
      typeof payload.error.message === "string"
        ? payload.error.message
        : `Stripe request failed (${response.status})`;
    throw new Error(message);
  }
  return payload;
}

/**
 * Stamp the Stripe customer with the PostHog visitor id.
 * PostHog joins Stripe revenue to a person through this metadata key.
 */
export async function linkStripeCustomerToVisitor(
  sessionId: string | null,
  visitorId: string | null,
): Promise<StripeLinkResult> {
  if (!ENV.stripeSecretKey || !sessionId || !SESSION_ID_RE.test(sessionId)) {
    return "skipped";
  }

  try {
    const session = (await stripeForm(
      `checkout/sessions/${encodeURIComponent(sessionId)}`,
      { method: "GET" },
    )) as StripeSession;

    if (session.payment_status !== "paid") return "skipped";

    const distinctId = session.client_reference_id ?? "";
    if (!VISITOR_ID_RE.test(distinctId)) return "skipped";
    if (visitorId && visitorId !== distinctId) return "skipped";

    const id = customerId(session.customer);
    if (!id) return "skipped";

    const body = new URLSearchParams();
    body.set(`metadata[${DISTINCT_ID_KEY}]`, distinctId);
    await stripeForm(`customers/${encodeURIComponent(id)}`, {
      method: "POST",
      body,
    });
    return "linked";
  } catch (error) {
    console.error("[Paywall] Stripe customer link failed:", error);
    return "failed";
  }
}
