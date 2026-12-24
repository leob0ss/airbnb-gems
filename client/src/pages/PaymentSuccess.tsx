import BrandMark from "@/components/BrandMark";
import { Button } from "@/components/ui/button";
import { identifyVisitor, track } from "@/lib/analytics";
import {
  isSearchPaywallUnlocked,
  markLifetimeAccess,
} from "@/lib/listingAccess";
import {
  paidEventProperties,
  paidInsertId,
  unlockedEventProperties,
  unlockedInsertId,
} from "@/lib/paymentAnalytics";
import {
  clearCheckoutPending,
  markCheckoutSessionProcessed,
  readCheckoutSessionId,
  stripCheckoutReturnParams,
  wasCheckoutPending,
} from "@/lib/stripePayment";
import { getVisitorId } from "@/lib/visitorId";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";

async function logPaid(visitorId: string, sessionId: string) {
  try {
    await fetch("/api/paywall", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "paywall_paid",
        visitorId,
        sessionId,
        insertId: paidInsertId(sessionId),
        unlockedInsertId: unlockedInsertId(sessionId),
      }),
    });
  } catch {
    // Unlock locally even if logging fails.
  }
}

function fulfillCheckoutReturn(): boolean {
  const sessionId = readCheckoutSessionId(window.location.search);
  if (sessionId) {
    const nextUrl = stripCheckoutReturnParams(window.location.href);
    window.history.replaceState(null, "", nextUrl);
  }

  if (isSearchPaywallUnlocked()) return true;
  if (!sessionId) return false;
  if (!wasCheckoutPending()) return false;
  if (!markCheckoutSessionProcessed(sessionId)) {
    return isSearchPaywallUnlocked();
  }

  clearCheckoutPending();
  markLifetimeAccess();

  const visitorId = getVisitorId();
  track("paywall_paid", paidEventProperties(sessionId), { sendInstantly: true });
  track("paywall_unlocked", unlockedEventProperties(sessionId), {
    sendInstantly: true,
  });
  identifyVisitor({ paid: true });
  void logPaid(visitorId, sessionId);
  return true;
}

export default function PaymentSuccess() {
  const [, setLocation] = useLocation();
  const [unlocked, setUnlocked] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const ok = fulfillCheckoutReturn();
    setUnlocked(ok);
    setReady(true);
    if (!ok) setLocation("/");
  }, [setLocation]);

  if (!ready || !unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 text-sm text-muted-foreground">
        Confirming payment…
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <BrandMark />
      <div className="mt-10 w-full max-w-md rounded-2xl border border-border bg-background p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#FF385C]/10">
          <Check className="h-6 w-6 text-[#FF385C]" strokeWidth={2.5} />
        </div>
        <h1 className="mb-2 text-xl font-bold text-foreground">You're in</h1>
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
          Lifetime access is unlocked. Search as many times as you like.
        </p>
        <Button
          onClick={() => setLocation("/")}
          className="h-12 w-full rounded-xl bg-foreground text-sm font-semibold text-background hover:bg-foreground/90"
        >
          Keep browsing
        </Button>
      </div>
    </div>
  );
}
