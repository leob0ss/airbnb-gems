/** Lifetime access is $4.99. Revenue analytics expects the minor unit (cents). */
export const LIFETIME_ACCESS_PRICE_CENTS = 499;
export const LIFETIME_ACCESS_CURRENCY = "USD";
export const LIFETIME_ACCESS_PRODUCT = "Airbnb Gems Lifetime Access";

export function paidInsertId(sessionId: string): string {
  return `paywall_paid:${sessionId}`;
}

export function unlockedInsertId(sessionId: string): string {
  return `paywall_unlocked:${sessionId}`;
}

export function rejectedInsertId(visitorId: string, at = Date.now()): string {
  return `paywall_rejected:${visitorId}:${at}`;
}

export function paidEventProperties(sessionId: string) {
  return {
    session_id: sessionId,
    revenue: LIFETIME_ACCESS_PRICE_CENTS,
    currency: LIFETIME_ACCESS_CURRENCY,
    product: LIFETIME_ACCESS_PRODUCT,
    $insert_id: paidInsertId(sessionId),
  };
}

export function unlockedEventProperties(sessionId: string) {
  return {
    trigger: "stripe_return",
    session_id: sessionId,
    $insert_id: unlockedInsertId(sessionId),
  };
}
