import { insertPaywallEvent, isPaywallDbConfigured } from "./db.js";
import { ENV } from "../_core/env.js";
import { notifyOwner } from "../_core/notification.js";
import { formatPacificTimestamp } from "../_core/pacificTime.js";

export type PaywallEventResult =
  | { success: true; id: number; email: "sent" | "failed" | "not_configured" | "n/a" }
  | { success: false; error: string };

const ALLOWED_EVENTS = new Set(["paywall_paid", "paywall_rejected"]);
const SESSION_ID_RE = /^cs_(?:live|test)_[A-Za-z0-9]+$/;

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

export function parsePaywallInput(
  body: unknown
):
  | PaywallEventResult
  | { event: string; visitorId: string | null; sessionId: string | null } {
  if (!body || typeof body !== "object") {
    return { success: false, error: "Invalid request body." };
  }

  const { event, visitorId, sessionId } = body as Record<string, unknown>;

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

  return {
    event,
    visitorId: normalizedVisitorId,
    sessionId: normalizedSessionId,
  };
}

export async function submitPaywallEvent(body: unknown): Promise<PaywallEventResult> {
  const parsed = parsePaywallInput(body);
  if ("success" in parsed) return parsed;

  // Email first, like the Describe search email: it must not depend on the
  // database being reachable.
  let email: "sent" | "failed" | "not_configured" | "n/a" = "n/a";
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

  return { success: true, id, email };
}
