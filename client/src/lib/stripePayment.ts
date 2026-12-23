const PENDING_KEY = "ag_stripe_checkout_pending";
const PROCESSED_SESSION_KEY = "ag_stripe_session_processed";

/** Public live Payment Link for Airbnb Gems lifetime access. */
export const STRIPE_PAYMENT_LINK =
  "https://buy.stripe.com/4gMfZgcjtewz4e95MzafS01";

/** Stripe Checkout Session ids look like cs_live_… or cs_test_…. */
const SESSION_ID_RE = /^cs_(?:live|test)_[A-Za-z0-9]+$/;

export function parseStripePaymentLink(
  raw: string | undefined | null,
): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (url.hostname !== "buy.stripe.com") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function getStripePaymentLink(): string | null {
  return (
    parseStripePaymentLink(
      import.meta.env.VITE_STRIPE_PAYMENT_LINK as string | undefined,
    ) ?? parseStripePaymentLink(STRIPE_PAYMENT_LINK)
  );
}

export function buildStripeCheckoutUrl(
  visitorId: string,
  paymentLink: string | null = getStripePaymentLink(),
): string | null {
  if (!paymentLink) return null;
  const url = new URL(paymentLink);
  if (/^[A-Za-z0-9_-]{1,200}$/.test(visitorId)) {
    url.searchParams.set("client_reference_id", visitorId);
  }
  url.searchParams.set("utm_source", "airbnb-gems");
  url.searchParams.set("utm_medium", "paywall");
  return url.toString();
}

export function readCheckoutSessionId(search: string): string | null {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const sessionId = params.get("session_id") ?? "";
  return SESSION_ID_RE.test(sessionId) ? sessionId : null;
}

export function stripCheckoutReturnParams(href: string): string {
  const url = new URL(href);
  url.searchParams.delete("session_id");
  url.searchParams.delete("checkout");
  return `${url.pathname}${url.search}${url.hash}`;
}

export function markCheckoutPending(): void {
  try {
    localStorage.setItem(PENDING_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

export function wasCheckoutPending(): boolean {
  try {
    return localStorage.getItem(PENDING_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearCheckoutPending(): void {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function markCheckoutSessionProcessed(sessionId: string): boolean {
  try {
    if (sessionStorage.getItem(PROCESSED_SESSION_KEY) === sessionId) {
      return false;
    }
    sessionStorage.setItem(PROCESSED_SESSION_KEY, sessionId);
    return true;
  } catch {
    return true;
  }
}
