import { describe, expect, it } from "vitest";
import {
  LIFETIME_ACCESS_CURRENCY,
  LIFETIME_ACCESS_PRICE_CENTS,
  LIFETIME_ACCESS_PRODUCT,
  paidEventProperties,
  paidInsertId,
  rejectedInsertId,
  unlockedEventProperties,
  unlockedInsertId,
} from "./paymentAnalytics";

describe("paidEventProperties", () => {
  it("sends cents, currency, and a stable insert id for a checkout session", () => {
    expect(paidEventProperties("cs_live_abc123")).toEqual({
      session_id: "cs_live_abc123",
      revenue: LIFETIME_ACCESS_PRICE_CENTS,
      currency: LIFETIME_ACCESS_CURRENCY,
      product: LIFETIME_ACCESS_PRODUCT,
      $insert_id: "paywall_paid:cs_live_abc123",
    });
  });
});

describe("unlockedEventProperties", () => {
  it("marks the Stripe return unlock with the same checkout session", () => {
    expect(unlockedEventProperties("cs_test_xyz")).toEqual({
      trigger: "stripe_return",
      session_id: "cs_test_xyz",
      $insert_id: unlockedInsertId("cs_test_xyz"),
    });
  });
});

describe("insert ids", () => {
  it("keeps paid and rejected ids distinct", () => {
    expect(paidInsertId("cs_live_abc123")).toBe("paywall_paid:cs_live_abc123");
    expect(rejectedInsertId("swift-otter-4821", 1700000000000)).toBe(
      "paywall_rejected:swift-otter-4821:1700000000000",
    );
  });
});
