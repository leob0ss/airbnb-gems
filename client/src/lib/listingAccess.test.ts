import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  isSearchPaywallUnlocked,
  markSearchPaywallUnlocked,
  PAYWALL_SEARCH_NUMBER,
  registerSearchAttempt,
} from "./listingAccess";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key) {
      return store.get(key) ?? null;
    },
    key(index) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key) {
      store.delete(key);
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
  };
}

describe("registerSearchAttempt", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      value: createMemoryStorage(),
      configurable: true,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("paywalls the fifth search", () => {
    expect(PAYWALL_SEARCH_NUMBER).toBe(5);

    for (let attempt = 1; attempt < PAYWALL_SEARCH_NUMBER; attempt += 1) {
      expect(registerSearchAttempt()).toBe(true);
    }

    expect(registerSearchAttempt()).toBe(false);
    expect(registerSearchAttempt()).toBe(false);
  });

  it("lets a paid visitor search past the free limit", () => {
    markSearchPaywallUnlocked();
    expect(isSearchPaywallUnlocked()).toBe(true);

    for (let attempt = 1; attempt <= PAYWALL_SEARCH_NUMBER + 1; attempt += 1) {
      expect(registerSearchAttempt()).toBe(true);
    }
  });
});
