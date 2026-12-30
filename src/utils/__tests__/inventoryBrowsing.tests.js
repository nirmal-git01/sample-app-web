import {
  SORT_STORAGE_KEY,
  browseInventory,
  isValidSort,
  loadSortPreference,
  parsePrice,
  saveSortPreference,
  validatePriceRange,
} from "../inventoryBrowsing";
import { InventoryData } from "../InventoryData";

describe("inventoryBrowsing", () => {
  afterEach(() => {
    window.localStorage.clear();
    jest.restoreAllMocks();
  });

  describe("parsePrice", () => {
    it.each([[""], ["  "], [null], [undefined]])("treats %p as no bound", (v) =>
      expect(parsePrice(v)).toBeNull(),
    );
    it("parses valid numbers", () => {
      expect(parsePrice("0")).toBe(0);
      expect(parsePrice("9.99")).toBe(9.99);
    });
    it.each([["abc"], ["-1"], ["Infinity"]])("rejects %p", (v) =>
      expect(parsePrice(v)).toBeNaN(),
    );
  });

  describe("validatePriceRange", () => {
    it("accepts empty and valid ranges", () => {
      expect(validatePriceRange("", "")).toEqual({
        min: null,
        max: null,
        minError: "",
        maxError: "",
      });
      expect(validatePriceRange("5", "10")).toMatchObject({ min: 5, max: 10 });
      expect(validatePriceRange("5", "5").maxError).toBe("");
    });
    it("flags invalid min and max", () => {
      const r = validatePriceRange("x", "y");
      expect(r.minError).toBeTruthy();
      expect(r.maxError).toBeTruthy();
      expect(r.min).toBeNull();
      expect(r.max).toBeNull();
    });
    it("flags min greater than max", () => {
      const r = validatePriceRange("20", "10");
      expect(r.maxError).toMatch(/at least the minimum/);
      expect(r.max).toBeNull();
    });
  });

  describe("browseInventory", () => {
    it("defaults to name A-Z with all items", () => {
      const r = browseInventory(InventoryData);
      expect(r).toHaveLength(InventoryData.length);
      expect(r[0].name).toBe("Sauce Labs Backpack");
    });
    it("searches by name, case-insensitive", () => {
      const r = browseInventory(InventoryData, { query: "  t-SHIRT " });
      expect(r.length).toBeGreaterThan(0);
      r.forEach((i) => expect(i.name.toLowerCase()).toContain("t-shirt"));
    });
    it("filters by price range inclusive", () => {
      const r = browseInventory(InventoryData, { min: 9.99, max: 15.99 });
      expect(r.length).toBeGreaterThan(0);
      r.forEach((i) => {
        expect(i.price).toBeGreaterThanOrEqual(9.99);
        expect(i.price).toBeLessThanOrEqual(15.99);
      });
    });
    it("returns empty when nothing matches", () => {
      expect(browseInventory(InventoryData, { query: "zzz" })).toEqual([]);
    });
    it.each([
      ["za", (a, b) => a.name >= b.name],
      ["lohi", (a, b) => a.price <= b.price],
      ["hilo", (a, b) => a.price >= b.price],
    ])("sorts by %s", (sort, ordered) => {
      const r = browseInventory(InventoryData, { sort });
      for (let i = 1; i < r.length; i++) {
        expect(ordered(r[i - 1], r[i])).toBe(true);
      }
    });
  });

  describe("sort preference", () => {
    it("validates sort keys", () => {
      expect(isValidSort("az")).toBe(true);
      expect(isValidSort("nope")).toBe(false);
    });
    it("round-trips a valid preference", () => {
      saveSortPreference("hilo");
      expect(window.localStorage.getItem(SORT_STORAGE_KEY)).toBe("hilo");
      expect(loadSortPreference()).toBe("hilo");
    });
    it("ignores invalid stored values", () => {
      window.localStorage.setItem(SORT_STORAGE_KEY, "bogus");
      expect(loadSortPreference()).toBeNull();
    });
    it("survives unavailable storage", () => {
      jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("denied");
      });
      jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("denied");
      });
      expect(loadSortPreference()).toBeNull();
      expect(() => saveSortPreference("za")).not.toThrow();
    });
  });
});
