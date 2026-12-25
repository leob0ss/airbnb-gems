import { Check, X } from "lucide-react";
import { useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { rejectedInsertId } from "@/lib/paymentAnalytics";
import {
  buildStripeCheckoutUrl,
  markCheckoutPending,
} from "@/lib/stripePayment";

interface PaywallModalProps {
  visitorId: string;
  onClose: () => void;
}

const BENEFITS = [
  {
    title: "Unlimited searches",
    detail: "Search as many times as you like, no limits",
  },
  {
    title: "Unlock 15+ filters",
    detail: "Cabin, cave, farm, boat... all original Airbnb filters",
  },
  {
    title: "Support this project",
    detail: "Helps cover hosting and AI token costs",
  },
] as const;

export default function PaywallModal({ visitorId, onClose }: PaywallModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const outcomeLogged = useRef(false);

  async function logRejected() {
    if (outcomeLogged.current) return;
    outcomeLogged.current = true;

    const insertId = rejectedInsertId(visitorId);
    track("paywall_rejected", { $insert_id: insertId }, { sendInstantly: true });

    try {
      await fetch("/api/paywall", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "paywall_rejected",
          visitorId,
          insertId,
        }),
      });
    } catch {
      // Closing the paywall should still work if logging fails.
    }
  }

  function handleClose() {
    void logRejected();
    onClose();
  }

  function handleCheckout() {
    const checkoutUrl = buildStripeCheckoutUrl(visitorId);
    if (!checkoutUrl) {
      setError("Checkout is unavailable right now. Please try again later.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    outcomeLogged.current = true;
    track("paywall_checkout_started", undefined, { sendInstantly: true });
    markCheckoutPending();
    window.location.assign(checkoutUrl);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 dark:bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        className="relative bg-background dark:bg-card dark:border dark:border-white/15 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 fade-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-10 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-gradient-to-b from-[#FFF0F3] dark:from-[#FF385C]/15 to-background dark:to-card px-8 pt-8 pb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FF385C] mb-3">
            Out of free searches
          </p>
          <h2 className="text-2xl font-bold text-foreground tracking-tight leading-snug mb-2">
            Get unlimited searches
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Better filters for finding unique Airbnb stays — so you skip
            the endless scroll and book a place worth remembering.
          </p>
        </div>

        <div className="px-8 pb-8">
          <ul className="space-y-3.5 mb-7">
            {BENEFITS.map((benefit) => (
              <li key={benefit.title} className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FF385C]/10">
                  <Check
                    className="h-3 w-3 text-[#FF385C]"
                    strokeWidth={3}
                  />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-foreground">
                    {benefit.title}
                  </span>
                  <span className="block text-xs text-muted-foreground leading-relaxed mt-0.5">
                    {benefit.detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <button
            onClick={handleCheckout}
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] disabled:opacity-50 transition-colors mb-2 shadow-sm shadow-[#FF385C]/25"
          >
            {isSubmitting ? "Redirecting to checkout…" : "Get lifetime access for $4.99"}
          </button>
          {error && (
            <p className="mb-2 text-center text-xs text-[#FF385C]">{error}</p>
          )}
          <button
            onClick={handleClose}
            className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
