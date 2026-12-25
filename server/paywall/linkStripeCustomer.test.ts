import { afterEach, describe, expect, it, vi } from "vitest";

describe("linkStripeCustomerToVisitor", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    delete process.env.STRIPE_SECRET_KEY;
  });

  async function loadLinker() {
    vi.resetModules();
    return import("./linkStripeCustomer");
  }

  it("skips when no Stripe secret is configured", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { linkStripeCustomerToVisitor } = await loadLinker();

    await expect(
      linkStripeCustomerToVisitor("cs_live_abc123", "golden-rabbit-3095"),
    ).resolves.toBe("skipped");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stamps the paid checkout customer with the visitor distinct id", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_example";
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (String(url).includes("/checkout/sessions/")) {
        return Response.json({
          payment_status: "paid",
          client_reference_id: "golden-rabbit-3095",
          customer: "cus_123",
        });
      }
      expect(String(url)).toContain("/customers/cus_123");
      expect(init?.method).toBe("POST");
      expect(String(init?.body)).toContain(
        "metadata%5Bposthog_person_distinct_id%5D=golden-rabbit-3095",
      );
      return Response.json({ id: "cus_123" });
    });
    vi.stubGlobal("fetch", fetchMock);
    const { linkStripeCustomerToVisitor } = await loadLinker();

    await expect(
      linkStripeCustomerToVisitor("cs_live_abc123", "golden-rabbit-3095"),
    ).resolves.toBe("linked");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not stamp a customer when the checkout is unpaid", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_example";
    const fetchMock = vi.fn(async () =>
      Response.json({
        payment_status: "unpaid",
        client_reference_id: "golden-rabbit-3095",
        customer: "cus_123",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { linkStripeCustomerToVisitor } = await loadLinker();

    await expect(
      linkStripeCustomerToVisitor("cs_live_abc123", "golden-rabbit-3095"),
    ).resolves.toBe("skipped");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not stamp a customer when the visitor does not match the checkout", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_example";
    const fetchMock = vi.fn(async () =>
      Response.json({
        payment_status: "paid",
        client_reference_id: "golden-rabbit-3095",
        customer: "cus_123",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { linkStripeCustomerToVisitor } = await loadLinker();

    await expect(
      linkStripeCustomerToVisitor("cs_live_abc123", "swift-otter-4821"),
    ).resolves.toBe("skipped");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("skips a paid checkout that did not create a Stripe customer", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_example";
    const fetchMock = vi.fn(async () =>
      Response.json({
        payment_status: "paid",
        client_reference_id: "golden-rabbit-3095",
        customer: null,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { linkStripeCustomerToVisitor } = await loadLinker();

    await expect(
      linkStripeCustomerToVisitor("cs_live_abc123", "golden-rabbit-3095"),
    ).resolves.toBe("skipped");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
