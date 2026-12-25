import { describe, expect, it } from "vitest";
import { parsePaywallInput } from "./submitPaywallEvent";

describe("parsePaywallInput", () => {
  it("accepts paywall_paid with visitor and checkout session", () => {
    expect(
      parsePaywallInput({
        event: "paywall_paid",
        visitorId: "abc",
        sessionId: "cs_live_abc123",
      }),
    ).toEqual({
      event: "paywall_paid",
      visitorId: "abc",
      sessionId: "cs_live_abc123",
      insertId: null,
      unlockedInsertId: null,
    });
  });

  it("accepts a Stripe Checkout Session id on paid events", () => {
    expect(
      parsePaywallInput({
        event: "paywall_paid",
        visitorId: "abc",
        sessionId: "cs_test_a1B2c3",
        insertId: "paywall_paid:cs_test_a1B2c3",
        unlockedInsertId: "paywall_unlocked:cs_test_a1B2c3",
      }),
    ).toEqual({
      event: "paywall_paid",
      visitorId: "abc",
      sessionId: "cs_test_a1B2c3",
      insertId: "paywall_paid:cs_test_a1B2c3",
      unlockedInsertId: "paywall_unlocked:cs_test_a1B2c3",
    });
  });

  it("accepts paywall_rejected with an insert id", () => {
    expect(
      parsePaywallInput({
        event: "paywall_rejected",
        visitorId: "swift-otter-4821",
        insertId: "paywall_rejected:swift-otter-4821:1700000000000",
      }),
    ).toEqual({
      event: "paywall_rejected",
      visitorId: "swift-otter-4821",
      sessionId: null,
      insertId: "paywall_rejected:swift-otter-4821:1700000000000",
      unlockedInsertId: null,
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

  it("rejects a paid event with no checkout session", async () => {
    const { submitPaywallEvent } = await import("./submitPaywallEvent");
    await expect(
      submitPaywallEvent({ event: "paywall_paid", visitorId: "abc" }),
    ).resolves.toEqual({
      success: false,
      error: "Invalid checkout session.",
    });
  });

  it("rejects a malformed insert id", () => {
    expect(
      parsePaywallInput({
        event: "paywall_rejected",
        visitorId: "abc",
        insertId: "bad id",
      }),
    ).toEqual({
      success: false,
      error: "Invalid insert id.",
    });
  });
});
