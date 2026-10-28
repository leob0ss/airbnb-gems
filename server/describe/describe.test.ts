import { describe, expect, it } from "vitest";
import { CATALOG_BY_KEY } from "./catalog";
import { buildSearchUrl, chosenFilters, searchEmail, type Interpretation } from "./describe";
import { WORDS } from "./words";

const base: Interpretation = {
  place: "",
  checkin: "",
  checkout: "",
  flexibleLength: "none",
  flexibleMonths: [],
  adults: 0,
  children: 0,
  pets: false,
  priceMaxPerNight: 0,
  minBedrooms: 0,
  minBeds: 0,
  minBathrooms: 0,
  wishes: [],
  summary: "",
};

const params = (r: Partial<Interpretation>) =>
  new URL(buildSearchUrl({ ...base, ...r })).searchParams;

describe("buildSearchUrl", () => {
  it("maps a dated search with price, guests and filters", () => {
    const qs = params({
      place: "Asheville, NC",
      checkin: "2026-10-09",
      checkout: "2026-10-11",
      adults: 2,
      pets: true,
      priceMaxPerNight: 200,
      wishes: [
        {
          phrase: "cabin or treehouse",
          matches: [
            { filter: "cabin", word: "cabin" },
            { filter: "treehouse", word: "treehouse" },
          ],
        },
        { phrase: "hot tub", matches: [{ filter: "hot-tub", word: "hot tub" }] },
        { phrase: "near hiking trails", matches: [] },
        { phrase: "cozy cabin", matches: [{ filter: "cabin", word: "cabin" }] },
      ],
    });
    expect(qs.get("query")).toBe("Asheville, NC");
    expect(qs.get("checkin")).toBe("2026-10-09");
    expect(qs.get("adults")).toBe("2");
    expect(qs.get("pets")).toBe("1");
    expect(qs.get("price_max")).toBe("400");
    expect(qs.get("price_filter_num_nights")).toBe("2");
    expect(qs.getAll("property_type_id[]")).toEqual(["4", "6"]);
    expect(qs.getAll("amenities[]")).toEqual(["25"]);
    expect(qs.get("currency")).toBe("USD");
  });

  it("uses flexible dates when there are no exact dates", () => {
    const qs = params({
      flexibleLength: "weekend",
      flexibleMonths: ["may"],
      priceMaxPerNight: 150,
    });
    expect(qs.get("checkin")).toBeNull();
    expect(qs.get("date_picker_type")).toBe("flexible_dates");
    expect(qs.getAll("flexible_trip_lengths[]")).toEqual(["weekend_trip"]);
    expect(qs.getAll("flexible_trip_dates[]")).toEqual(["may"]);
    expect(qs.get("price_max")).toBe("300");
  });

  it("leaves out everything that wasn't asked for", () => {
    const qs = params({});
    expect([...qs.keys()]).toEqual(["refinement_paths[]", "search_mode", "currency"]);
  });
});

describe("chosenFilters", () => {
  const wish = (...filters: string[]) => ({
    phrase: filters.join(" "),
    matches: filters.map((filter) => ({ filter, word: filter })),
  });

  it("drops OMG! and Design when several property types are chosen", () => {
    const r = { ...base, wishes: [wish("train", "dome"), wish("omg", "design"), wish("hot-tub")] };
    expect(chosenFilters(r)).toEqual(["train", "dome", "hot-tub"]);
  });

  it("drops Amazing views when Top of the world already implies it", () => {
    const r = { ...base, wishes: [wish("top-of-the-world"), wish("amazing-views")] };
    expect(chosenFilters(r)).toEqual(["top-of-the-world"]);
  });

  it("keeps OMG! and Design with a single property type", () => {
    const r = { ...base, wishes: [wish("castle"), wish("omg")] };
    expect(chosenFilters(r)).toEqual(["castle", "omg"]);
  });

  it("searches any of the unique property types and drops OMG! alongside them", () => {
    const r = { ...base, wishes: [wish("unique", "omg")] };
    expect(chosenFilters(r)).toEqual(["unique"]);
    const qs = params({ wishes: r.wishes });
    expect(qs.getAll("property_type_id[]").sort()).toEqual(
      ["4", "11", "6", "5", "18", "17", "24", "23", "67", "8", "63"].sort(),
    );
    expect(qs.getAll("kg_and_tags[]")).toEqual([]);
  });

  it("prefers a named property type over the generic unique set", () => {
    const r = { ...base, wishes: [wish("unique", "treehouse")] };
    expect(chosenFilters(r)).toEqual(["treehouse"]);
  });
});

describe("searchEmail", () => {
  const email = (r: Partial<Interpretation>) => {
    const full = { ...base, ...r };
    return searchEmail("a query", full, buildSearchUrl(full), null).content;
  };

  it("lists every setting applied to the Airbnb link", () => {
    const content = email({
      place: "Oklahoma City, OK",
      checkin: "2026-11-22",
      checkout: "2026-11-23",
      adults: 2,
      pets: true,
      priceMaxPerNight: 150,
      minBedrooms: 4,
      minBeds: 6,
      minBathrooms: 3,
      wishes: [{ phrase: "hot tub", matches: [{ filter: "hot-tub", word: "hot tub" }] }],
    });
    expect(content).toContain("Location: Oklahoma City, OK");
    expect(content).toContain("Dates: 2026-11-22 to 2026-11-23");
    expect(content).toContain("Guests: 2 adults, pets");
    expect(content).toContain("Max price: $150 per night");
    expect(content).toContain("Min bedrooms: 4");
    expect(content).toContain("Min beds: 6");
    expect(content).toContain("Min bathrooms: 3");
    expect(content).toContain("Filters: Hot tub");
  });

  it("leaves out settings that weren't applied", () => {
    const content = email({});
    expect(content).not.toMatch(/Location|Dates|Guests|Max price|Min bedrooms|Filters/);
  });

  it("describes flexible dates", () => {
    expect(email({ flexibleLength: "weekend", flexibleMonths: ["may"] })).toContain(
      "Dates: flexible, a weekend in may",
    );
  });
});

describe("words", () => {
  it("only describes filters that exist in the catalog", () => {
    expect(Object.keys(WORDS).filter((key) => !CATALOG_BY_KEY.has(key))).toEqual([]);
  });
});
