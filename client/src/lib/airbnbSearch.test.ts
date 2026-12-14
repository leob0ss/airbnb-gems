import { describe, expect, it } from "vitest";
import {
  DEFAULT_PRICE_FILTER_NIGHTS,
  buildAirbnbSearchUrl,
  priceFilterNights,
  toggleVibeKey,
} from "./airbnbSearch";
import { PROPERTY_VIBES } from "./vibes";

describe("priceFilterNights", () => {
  it("uses trip length when dates are set", () => {
    expect(priceFilterNights("2026-08-10", "2026-08-13")).toBe(3);
  });

  it("falls back to default when dates are missing", () => {
    expect(priceFilterNights()).toBe(DEFAULT_PRICE_FILTER_NIGHTS);
    expect(priceFilterNights("2026-08-10")).toBe(DEFAULT_PRICE_FILTER_NIGHTS);
  });
});

describe("buildAirbnbSearchUrl price max", () => {
  it("converts nightly max to stay total for dated searches", () => {
    const url = buildAirbnbSearchUrl({
      selectedKeys: [],
      checkin: "2026-08-10",
      checkout: "2026-08-13",
      priceMax: 200,
    });
    const qs = new URL(url).searchParams;
    expect(qs.get("price_max")).toBe("600");
    expect(qs.get("price_filter_num_nights")).toBe("3");
  });

  it("uses default nights when undated", () => {
    const url = buildAirbnbSearchUrl({
      selectedKeys: [],
      priceMax: 200,
    });
    const qs = new URL(url).searchParams;
    expect(qs.get("price_max")).toBe(String(200 * DEFAULT_PRICE_FILTER_NIGHTS));
    expect(qs.get("price_filter_num_nights")).toBe(
      String(DEFAULT_PRICE_FILTER_NIGHTS),
    );
  });
});

describe("buildAirbnbSearchUrl boat / houseboat merge", () => {
  it("ORs Boat and Houseboat property types", () => {
    const url = buildAirbnbSearchUrl({ selectedKeys: ["p:8"] });
    const qs = new URL(url).searchParams;
    expect(qs.getAll("property_type_id[]")).toEqual(["8", "64"]);
    expect(qs.getAll("kg_or_tags[]")).toEqual([]);
    expect(qs.getAll("kg_and_tags[]")).toEqual([]);
  });
});

describe("toggleVibeKey", () => {
  const cabin = PROPERTY_VIBES.find((v) => v.label === "Cabin")!;
  const villa = PROPERTY_VIBES.find((v) => v.label === "Villa")!;

  it("selects a category when none are selected", () => {
    expect([...toggleVibeKey(new Set(), cabin)]).toEqual(["p:4"]);
  });

  it("clears the same category when clicked again", () => {
    expect([...toggleVibeKey(new Set(["p:4"]), cabin)]).toEqual([]);
  });

  it("replaces an existing selection instead of adding a second", () => {
    expect([...toggleVibeKey(new Set(["p:4"]), villa)]).toEqual(["p:11"]);
  });
});

