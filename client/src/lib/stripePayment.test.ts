import { describe, expect, it } from "vitest";
import {
  STRIPE_PAYMENT_LINK,
  buildStripeCheckoutUrl,
  parseStripePaymentLink,
  readCheckoutSessionId,
  stripCheckoutReturnParams,
} from "./stripePayment";

describe("parseStripePaymentLink", () => {
  it("accepts a Stripe Payment Link", () => {
    expect(
      parseStripePaymentLink("https://buy.stripe.com/test_abc123"),
    ).toBe("https://buy.stripe.com/test_abc123");
  });

  it("rejects missing, non-https, and non-Stripe URLs", () => {
    expect(parseStripePaymentLink("")).toBeNull();
    expect(parseStripePaymentLink("http://buy.stripe.com/test_abc123")).toBeNull();
    expect(parseStripePaymentLink("https://example.com/pay")).toBeNull();
  });
});

describe("buildStripeCheckoutUrl", () => {
  it("adds the visitor id and paywall tracking params", () => {
    const url = buildStripeCheckoutUrl(
      "swift-otter-4821",
      "https://buy.stripe.com/test_abc123",
    );
    expect(url).toBeTruthy();
    const parsed = new URL(url!);
    expect(parsed.origin + parsed.pathname).toBe(
      "https://buy.stripe.com/test_abc123",
    );
    expect(parsed.searchParams.get("client_reference_id")).toBe(
      "swift-otter-4821",
    );
    expect(parsed.searchParams.get("utm_source")).toBe("airbnb-gems");
    expect(parsed.searchParams.get("utm_medium")).toBe("paywall");
  });

  it("returns null when no payment link is configured", () => {
    expect(buildStripeCheckoutUrl("swift-otter-4821", null)).toBeNull();
  });

  it("uses the live Airbnb Gems Payment Link by default", () => {
    const url = buildStripeCheckoutUrl("swift-otter-4821");
    expect(url).toBeTruthy();
    const parsed = new URL(url!);
    expect(parsed.origin + parsed.pathname).toBe(STRIPE_PAYMENT_LINK);
    expect(parsed.searchParams.get("client_reference_id")).toBe(
      "swift-otter-4821",
    );
  });
});

describe("readCheckoutSessionId", () => {
  it("reads a Stripe Checkout Session id from the return URL", () => {
    expect(
      readCheckoutSessionId("?session_id=cs_test_a1B2c3&checkout=success"),
    ).toBe("cs_test_a1B2c3");
    expect(readCheckoutSessionId("session_id=cs_live_xyz")).toBe("cs_live_xyz");
  });

  it("ignores missing or malformed session ids", () => {
    expect(readCheckoutSessionId("")).toBeNull();
    expect(readCheckoutSessionId("?session_id=not-a-session")).toBeNull();
    expect(readCheckoutSessionId("?checkout=success")).toBeNull();
  });
});

describe("stripCheckoutReturnParams", () => {
  it("removes Stripe return params and keeps the rest of the URL", () => {
    expect(
      stripCheckoutReturnParams(
        "https://airbnb-gems.vercel.app/v1?session_id=cs_test_abc&foo=1#top",
      ),
    ).toBe("/v1?foo=1#top");
  });
});
