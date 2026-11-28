import PaywallModal from "@/components/PaywallModal";
import { track } from "@/lib/analytics";
import {
  isSearchPaywallUnlocked,
  markSearchPaywallUnlocked,
  registerSearchAttempt,
} from "@/lib/listingAccess";
import { getVisitorId } from "@/lib/visitorId";
import { useCallback, useRef, useState, type ReactNode } from "react";

/**
 * Fake paywall on searches. Wrap a search in `gate(run)`: free searches run
 * immediately; once the limit is hit, the paywall opens instead. Clicking pay
 * unlocks the session and runs the blocked search when the dialog closes.
 * Dismissing it drops the search, and the next attempt shows the dialog again.
 */
export function useSearchPaywall(source: "describe" | "category"): {
  /** Returns true when the search may proceed right now (no paywall). */
  gate: (run: (deferred: boolean) => void) => boolean;
  paywall: ReactNode;
} {
  const [open, setOpen] = useState(false);
  const pending = useRef<((deferred: boolean) => void) | null>(null);

  const gate = useCallback(
    (run: (deferred: boolean) => void) => {
      if (registerSearchAttempt()) {
        run(false);
        return true;
      }
      pending.current = run;
      setOpen(true);
      track("paywall_shown", { trigger: "search_limit", source });
      return false;
    },
    [source],
  );

  const handleUnlock = useCallback(() => {
    markSearchPaywallUnlocked();
    track("paywall_unlocked", { trigger: "search_limit", source });
  }, [source]);

  const handleClose = useCallback(() => {
    const run = pending.current;
    pending.current = null;
    setOpen(false);
    if (isSearchPaywallUnlocked()) {
      run?.(true);
    } else {
      track("paywall_dismissed", { trigger: "search_limit", source });
    }
  }, [source]);

  const paywall = open ? (
    <PaywallModal
      visitorId={getVisitorId()}
      onClose={handleClose}
      onUnlock={handleUnlock}
    />
  ) : null;

  return { gate, paywall };
}
