export const FREE_LISTING_CLICKS = 8;

const CLICKS_KEY = "ag_listing_clicks";
// Paid keys are separate from the old fake-paywall flags so visitors who
// clicked through the preview do not keep lifetime access.
const UNLOCKED_KEY = "ag_paywall_paid";
const LEGACY_UNLOCKED_KEY = "ag_paywall_unlocked";

export function getListingClickCount(): number {
  return parseInt(sessionStorage.getItem(CLICKS_KEY) ?? "0", 10) || 0;
}

export function incrementListingClickCount(): number {
  const next = getListingClickCount() + 1;
  sessionStorage.setItem(CLICKS_KEY, String(next));
  return next;
}

export function isPaywallUnlocked(): boolean {
  return sessionStorage.getItem(UNLOCKED_KEY) === "1";
}

export function markPaywallUnlocked(): void {
  sessionStorage.setItem(UNLOCKED_KEY, "1");
  try {
    sessionStorage.removeItem(LEGACY_UNLOCKED_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function shouldShowPaywall(): boolean {
  return !isPaywallUnlocked() && getListingClickCount() >= FREE_LISTING_CLICKS;
}

/** The Nth search (Describe or category) is the first one behind the paywall. */
export const PAYWALL_SEARCH_NUMBER = 3;

// localStorage (not sessionStorage) so closing the tab or coming back
// tomorrow doesn't reset the count.
const SEARCHES_KEY = "ag_search_attempts";
const SEARCH_UNLOCKED_KEY = "ag_search_paywall_paid";
const LEGACY_SEARCH_UNLOCKED_KEY = "ag_search_paywall_unlocked";

export function getSearchAttemptCount(): number {
  return parseInt(localStorage.getItem(SEARCHES_KEY) ?? "0", 10) || 0;
}

export function isSearchPaywallUnlocked(): boolean {
  try {
    return localStorage.getItem(SEARCH_UNLOCKED_KEY) === "1";
  } catch {
    return true;
  }
}

export function markSearchPaywallUnlocked(): void {
  try {
    localStorage.setItem(SEARCH_UNLOCKED_KEY, "1");
    localStorage.removeItem(LEGACY_SEARCH_UNLOCKED_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** Lifetime access unlocks both the search paywall and the /v1 listing paywall. */
export function markLifetimeAccess(): void {
  markSearchPaywallUnlocked();
  try {
    markPaywallUnlocked();
  } catch {
    /* sessionStorage unavailable */
  }
}

/**
 * Count a search attempt and say whether it may go through. Searches before
 * the paywall number are free; from then on every attempt is blocked until
 * the visitor pays (which unlocks searching for good).
 */
export function registerSearchAttempt(): boolean {
  try {
    if (isSearchPaywallUnlocked()) return true;
    const next = getSearchAttemptCount() + 1;
    localStorage.setItem(SEARCHES_KEY, String(next));
    return next < PAYWALL_SEARCH_NUMBER;
  } catch {
    return true; // storage unavailable: never block
  }
}
