import { describe, expect, it } from "vitest";
import { parsePaywallInput } from "./submitPaywallEvent";

describe("parsePaywallInput", () => {
  it("accepts paywall_paid with visitor", () => {
    expect(parsePaywallInput({ event: "paywall_paid", visitorId: "abc" })).toEqual({
      event: "paywall_paid",
      visitorId: "abc",
      sessionId: null,
    });
  });

  it("accepts a Stripe Checkout Session id on paid events", () => {
    expect(
      parsePaywallInput({
        event: "paywall_paid",
        visitorId: "abc",
        sessionId: "cs_test_a1B2c3",
      }),
    ).toEqual({
      event: "paywall_paid",
      visitorId: "abc",
      sessionId: "cs_test_a1B2c3",
    });
  });

  it("rejects unknown events", () => {
    expect(parsePaywallInput({ event: "purchase" })).toEqual({
      success: false,
      error: "Invalid event.",
    });
  });

  it("rejects a malformed checkout session", () => {
    expect(
      parsePaywallInput({ event: "paywall_paid", sessionId: "not-a-session" }),
    ).toEqual({
      success: false,
      error: "Invalid checkout session.",
    });
  });
});
