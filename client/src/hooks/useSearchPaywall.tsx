import PaywallModal from "@/components/PaywallModal";
import { track } from "@/lib/analytics";
import {
  isSearchPaywallUnlocked,
  registerSearchAttempt,
} from "@/lib/listingAccess";
import { getVisitorId } from "@/lib/visitorId";
import { useCallback, useState, type ReactNode } from "react";

/**
 * Paywall on searches. Wrap a search in `gate(run)`: free searches run
 * immediately; once the limit is hit, the paywall opens instead. Paying
 * happens on Stripe; access unlocks when the visitor returns from checkout.
 * Dismissing the dialog drops the search, and the next attempt shows it again.
 */
export function useSearchPaywall(source: "describe" | "category"): {
  /** Returns true when the search may proceed right now (no paywall). */
  gate: (run: () => void) => boolean;
  paywall: ReactNode;
} {
  const [open, setOpen] = useState(false);

  const gate = useCallback(
    (run: () => void) => {
      if (registerSearchAttempt()) {
        run();
        return true;
      }
      setOpen(true);
      track("paywall_shown", { trigger: "search_limit", source });
      return false;
    },
    [source],
  );

  const handleClose = useCallback(() => {
    setOpen(false);
    if (!isSearchPaywallUnlocked()) {
      track("paywall_dismissed", { trigger: "search_limit", source });
    }
  }, [source]);

  const paywall = open ? (
    <PaywallModal visitorId={getVisitorId()} onClose={handleClose} />
  ) : null;

  return { gate, paywall };
}
