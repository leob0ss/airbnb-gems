import PaymentSuccessModal from "@/components/PaymentSuccessModal";
import { track } from "@/lib/analytics";
import { markLifetimeAccess } from "@/lib/listingAccess";
import {
  clearCheckoutPending,
  markCheckoutSessionProcessed,
  readCheckoutSessionId,
  stripCheckoutReturnParams,
  wasCheckoutPending,
} from "@/lib/stripePayment";
import { getVisitorId } from "@/lib/visitorId";
import { useEffect, useState } from "react";

async function logPaid(visitorId: string, sessionId: string) {
  try {
    await fetch("/api/paywall", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "paywall_paid",
        visitorId,
        sessionId,
      }),
    });
  } catch {
    // Unlock locally even if logging fails.
  }
}

export default function CheckoutReturn() {
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const sessionId = readCheckoutSessionId(window.location.search);
    if (!sessionId) return;

    const nextUrl = stripCheckoutReturnParams(window.location.href);
    window.history.replaceState(null, "", nextUrl);

    if (!markCheckoutSessionProcessed(sessionId)) return;
    if (!wasCheckoutPending()) return;

    clearCheckoutPending();
    markLifetimeAccess();

    const visitorId = getVisitorId();
    track("paywall_paid", { session_id: sessionId });
    track("paywall_unlocked", { trigger: "stripe_return" });
    void logPaid(visitorId, sessionId);
    setShowSuccess(true);
  }, []);

  if (!showSuccess) return null;
  return <PaymentSuccessModal onClose={() => setShowSuccess(false)} />;
}
