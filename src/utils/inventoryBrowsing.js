import { sortAsc, sortDesc, sortHiLo, sortLoHi } from "./Sorting";

export const SORT_STORAGE_KEY = "inventory-sort";
export const DEFAULT_SORT = "az";
export const SEARCH_DEBOUNCE_MS = 300;
export const SORT_OPTIONS = [
  { key: "az", value: "Name (A to Z)" },
  { key: "za", value: "Name (Z to A)" },
  { key: "lohi", value: "Price (low to high)" },
  { key: "hilo", value: "Price (high to low)" },
];

export const isValidSort = (key) => SORT_OPTIONS.some((o) => o.key === key);

/**
 * Parse a price input. Empty string means "no bound" (null).
 * Returns NaN for anything that is not a finite, non-negative number.
 *
 * @param {string|null|undefined} value
 * @returns {number|null}
 */
export function parsePrice(value) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : NaN;
}

/**
 * Validate a min/max price pair of raw strings.
 *
 * @returns {{min: number|null, max: number|null, minError: string, maxError: string}}
 */
export function validatePriceRange(minRaw, maxRaw) {
  const min = parsePrice(minRaw);
  const max = parsePrice(maxRaw);
  let minError = "";
  let maxError = "";
  if (Number.isNaN(min)) minError = "Enter a valid minimum price";
  if (Number.isNaN(max)) maxError = "Enter a valid maximum price";
  if (!minError && !maxError && min !== null && max !== null && min > max) {
    maxError = "Maximum price must be at least the minimum price";
  }
  return {
    min: minError ? null : min,
    max: maxError ? null : max,
    minError,
    maxError,
  };
}

/**
 * Filter (search + price range) then sort the inventory.
 *
 * @param {Array} data
 * @param {{query?: string, min?: number|null, max?: number|null, sort?: string}} opts
 * @returns {Array}
 */
export function browseInventory(
  data,
  { query = "", min = null, max = null, sort = DEFAULT_SORT } = {},
) {
  const needle = query.trim().toLowerCase();
  const filtered = data.filter((item) => {
    if (needle && !item.name.toLowerCase().includes(needle)) return false;
    if (min !== null && Number(item.price) < min) return false;
    if (max !== null && Number(item.price) > max) return false;
    return true;
  });
  switch (sort) {
    case "za":
      return sortDesc(filtered, "name");
    case "hilo":
      return sortHiLo(filtered, "price");
    case "lohi":
      return sortLoHi(filtered, "price");
    default:
      return sortAsc(filtered, "name");
  }
}

export function loadSortPreference() {
  try {
    const stored = window.localStorage.getItem(SORT_STORAGE_KEY);
    return isValidSort(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function saveSortPreference(sort) {
  try {
    window.localStorage.setItem(SORT_STORAGE_KEY, sort);
  } catch {
    // storage unavailable; preference just isn't persisted
  }
}
