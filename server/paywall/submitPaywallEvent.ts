import { insertPaywallEvent, isPaywallDbConfigured } from "./db.js";
import { ENV } from "../_core/env.js";
import { notifyOwner } from "../_core/notification.js";
import { formatPacificTimestamp } from "../_core/pacificTime.js";
import { captureServerEvent } from "../_core/posthog.js";
import { linkStripeCustomerToVisitor } from "./linkStripeCustomer.js";

export type PaywallEventResult =
  | { success: true; id: number; email: "sent" | "failed" | "not_configured" | "n/a" }
  | { success: false; error: string };

const ALLOWED_EVENTS = new Set(["paywall_paid", "paywall_rejected"]);
const SESSION_ID_RE = /^cs_(?:live|test)_[A-Za-z0-9]+$/;
const INSERT_ID_RE = /^[A-Za-z0-9:_-]{1,160}$/;

/** Lifetime access is $4.99. Revenue analytics expects the minor unit (cents). */
export const LIFETIME_ACCESS_PRICE_CENTS = 499;
export const LIFETIME_ACCESS_CURRENCY = "USD";
export const LIFETIME_ACCESS_PRODUCT = "Airbnb Gems Lifetime Access";

const EVENT_NOTIFICATIONS: Record<
  string,
  { title: string; content: string }
> = {
  paywall_paid: {
    title: "Paywall: paid",
    content:
      "Someone returned from Stripe Checkout after buying lifetime access for $4.99.",
  },
};

function parseInsertId(value: unknown): string | null | { error: string } {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !INSERT_ID_RE.test(value)) {
    return { error: "Invalid insert id." };
  }
  return value;
}

export function parsePaywallInput(
  body: unknown
):
  | PaywallEventResult
  | {
      event: string;
      visitorId: string | null;
      sessionId: string | null;
      insertId: string | null;
      unlockedInsertId: string | null;
    } {
  if (!body || typeof body !== "object") {
    return { success: false, error: "Invalid request body." };
  }

  const { event, visitorId, sessionId, insertId, unlockedInsertId } =
    body as Record<string, unknown>;

  if (typeof event !== "string" || !ALLOWED_EVENTS.has(event)) {
    return { success: false, error: "Invalid event." };
  }

  let normalizedVisitorId: string | null = null;
  if (visitorId != null && visitorId !== "") {
    if (typeof visitorId !== "string" || visitorId.length > 64) {
      return { success: false, error: "Invalid visitor." };
    }
    normalizedVisitorId = visitorId;
  }

  let normalizedSessionId: string | null = null;
  if (sessionId != null && sessionId !== "") {
    if (typeof sessionId !== "string" || !SESSION_ID_RE.test(sessionId)) {
      return { success: false, error: "Invalid checkout session." };
    }
    normalizedSessionId = sessionId;
  }

  const normalizedInsertId = parseInsertId(insertId);
  if (normalizedInsertId && typeof normalizedInsertId === "object") {
    return { success: false, error: normalizedInsertId.error };
  }

  const normalizedUnlockedInsertId = parseInsertId(unlockedInsertId);
  if (
    normalizedUnlockedInsertId &&
    typeof normalizedUnlockedInsertId === "object"
  ) {
    return { success: false, error: normalizedUnlockedInsertId.error };
  }

  return {
    event,
    visitorId: normalizedVisitorId,
    sessionId: normalizedSessionId,
    insertId: normalizedInsertId,
    unlockedInsertId: normalizedUnlockedInsertId,
  };
}

async function capturePaywallAnalytics(parsed: {
  event: string;
  visitorId: string | null;
  sessionId: string | null;
  insertId: string | null;
  unlockedInsertId: string | null;
}): Promise<void> {
  const distinctId = parsed.visitorId;
  if (!distinctId) return;

  if (parsed.event === "paywall_paid") {
    const insertId =
      parsed.insertId ??
      (parsed.sessionId ? `paywall_paid:${parsed.sessionId}` : null);
    await captureServerEvent("paywall_paid", distinctId, {
      session_id: parsed.sessionId,
      revenue: LIFETIME_ACCESS_PRICE_CENTS,
      currency: LIFETIME_ACCESS_CURRENCY,
      product: LIFETIME_ACCESS_PRODUCT,
      $insert_id: insertId,
    });
    await captureServerEvent("paywall_unlocked", distinctId, {
      trigger: "stripe_return",
      session_id: parsed.sessionId,
      $insert_id:
        parsed.unlockedInsertId ??
        (parsed.sessionId ? `paywall_unlocked:${parsed.sessionId}` : null),
    });
    return;
  }

  await captureServerEvent("paywall_rejected", distinctId, {
    $insert_id: parsed.insertId,
  });
}

export async function submitPaywallEvent(body: unknown): Promise<PaywallEventResult> {
  const parsed = parsePaywallInput(body);
  if ("success" in parsed) return parsed;

  // Email first, like the Describe search email: it must not depend on the
  // database being reachable.
  let email: "sent" | "failed" | "not_configured" | "n/a" = "n/a";
  if (parsed.event === "paywall_paid" && !parsed.sessionId) {
    return { success: false, error: "Invalid checkout session." };
  }

  if (parsed.event === "paywall_paid") {
    const notification = EVENT_NOTIFICATIONS[parsed.event];
    const visitorLine = parsed.visitorId
      ? `\n\nVisitor: ${parsed.visitorId}`
      : "";
    const sessionLine = parsed.sessionId
      ? `\nCheckout session: ${parsed.sessionId}`
      : "";
    if (!ENV.resendApiKey || !ENV.notifyEmail) {
      email = "not_configured";
    }
    try {
      const ok = await notifyOwner({
        title: notification.title,
        content: `${notification.content}\n\nTime: ${formatPacificTimestamp()}${visitorLine}${sessionLine}`,
      });
      if (email !== "not_configured") email = ok ? "sent" : "failed";
    } catch (error) {
      email = "failed";
      console.error("[Paywall] Owner email failed:", error);
    }
  }

  // Logging the event is best effort; a database problem is logged, not surfaced.
  let id = 0;
  if (!isPaywallDbConfigured()) {
    console.warn("[Paywall] Event not saved: POSTGRES_URL is not configured.");
  } else {
    try {
      id = await insertPaywallEvent(parsed.event, parsed.visitorId);
    } catch (error) {
      console.error("[Paywall] Event not saved:", error);
    }
  }

  try {
    await capturePaywallAnalytics(parsed);
  } catch (error) {
    console.error("[Paywall] PostHog capture failed:", error);
  }

  if (parsed.event === "paywall_paid") {
    await linkStripeCustomerToVisitor(parsed.sessionId, parsed.visitorId);
  }

  return { success: true, id, email };
}
