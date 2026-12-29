import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { withRouter } from "../utils/withRouter";
import {
  isErrorUser,
  isPerformanceGlitchUser,
  isProblemUser,
  isVisualUser,
} from "../utils/Credentials";
import InventoryListItem from "../components/InventoryListItem";
import SwagLabsFooter from "../components/Footer";
import HeaderContainer from "../components/HeaderContainer";
import {
  SEARCH_DEBOUNCE_MS,
  SORT_OPTIONS,
  browseInventory,
  isValidSort,
  loadSortPreference,
  saveSortPreference,
  validatePriceRange,
} from "../utils/inventoryBrowsing";
import Select from "../components/Select";
import "./Inventory.css";
import { BacktraceClient } from "@backtrace/react";

const Inventory = ({ data }) => {
  const InventoryData = data;
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";
  const urlMin = searchParams.get("minPrice") || "";
  const urlMax = searchParams.get("maxPrice") || "";
  const urlSort = searchParams.get("sort");
  // Precedence: URL > persisted preference > default
  const activeOption = isValidSort(urlSort)
    ? urlSort
    : loadSortPreference() || "az";

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [minInput, setMinInput] = useState(urlMin);
  const [maxInput, setMaxInput] = useState(urlMax);

  const updateParams = (changes) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) => {
          if (value) next.set(key, value);
          else next.delete(key);
        });
        return next;
      },
      { replace: true },
    );

  // Keep local inputs in sync when the URL changes externally (back/forward)
  useEffect(() => setSearchInput(urlQuery), [urlQuery]);
  useEffect(() => setMinInput(urlMin), [urlMin]);
  useEffect(() => setMaxInput(urlMax), [urlMax]);

  // Debounced search -> URL
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQuery) return undefined;
    const timer = setTimeout(
      () => updateParams({ q: trimmed }),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, urlQuery]);

  const priceRange = validatePriceRange(minInput, maxInput);
  // Only valid ranges are applied/synced; invalid input shows an error instead
  const appliedRange = validatePriceRange(urlMin, urlMax);

  const onPriceChange = (key, setter) => (event) => {
    const raw = event.target.value;
    setter(raw);
    const minRaw = key === "minPrice" ? raw : minInput;
    const maxRaw = key === "maxPrice" ? raw : maxInput;
    const next = validatePriceRange(minRaw, maxRaw);
    if (!next.minError && !next.maxError) {
      updateParams({ minPrice: minRaw.trim(), maxPrice: maxRaw.trim() });
    }
  };

  const hasActiveFilters = Boolean(
    searchInput || minInput || maxInput || urlQuery || urlMin || urlMax,
  );
  const clearAll = () => {
    setSearchInput("");
    setMinInput("");
    setMaxInput("");
    updateParams({ q: "", minPrice: "", maxPrice: "" });
  };

  const inventoryList = browseInventory(InventoryData, {
    query: urlQuery,
    min: appliedRange.min,
    max: appliedRange.max,
    sort: activeOption,
  });
  /* istanbul ignore next */
  const startPerformanceGlitch = (duration) => {
    const start = new Date().getTime();
    while (new Date().getTime() < start + duration) {
      // PageLoad increases
    }
  };
  const isVisualFailure = isVisualUser();
  const randomPrice = () => Math.round(Math.random() * 10000) / 100;

  /* istanbul ignore next */
  if (isPerformanceGlitchUser()) {
    startPerformanceGlitch(5000);
  }

  /**
   * @TODO:
   * This can't be tested yet because enzyme currently doesn't support ReactJS17,
   * see https://github.com/enzymejs/enzyme/issues/2429.
   * This means we can't fully mount the component and test all rendered components
   * and functions
   */
  /* istanbul ignore next */
  const sortByOption = (event) => {
    if (isProblemUser()) {
      // Bail out now if we're problem user so that we have a behaviour which is broken in Chrome only for sort.
      // select option onclick is not supported in Chrome but works in IE and FF
      return;
    } else if (isErrorUser()) {
      // Send an error with custom attributes to Backtrace
      BacktraceClient.instance.send("Sorting is broken!", {
        sortOption: event.target.value,
        InventoryData,
      });
      return alert(
        "Sorting is broken! This error has been reported to Backtrace.",
      );
    }

    saveSortPreference(event.target.value);
    updateParams({ sort: event.target.value });
  };

  return (
    <div id="page_wrapper" className="page_wrapper">
      <div id="contents_wrapper">
        <HeaderContainer
          secondaryTitle="Products"
          secondaryRightComponent={
            <Select
              activeOption={activeOption}
              ariaLabel="Sort products"
              options={SORT_OPTIONS}
              onChange={sortByOption}
              testId="product-sort-container"
            />
          }
        />
        <div className="inventory_toolbar" data-test="inventory-toolbar">
          <input
            type="search"
            className="inventory_search"
            placeholder="Search products"
            aria-label="Search products"
            data-test="inventory-search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <div className="inventory_price_filter">
            <input
              type="text"
              inputMode="decimal"
              className="inventory_price_input"
              placeholder="Min $"
              aria-label="Minimum price"
              aria-invalid={Boolean(priceRange.minError)}
              data-test="inventory-min-price"
              value={minInput}
              onChange={onPriceChange("minPrice", setMinInput)}
            />
            <input
              type="text"
              inputMode="decimal"
              className="inventory_price_input"
              placeholder="Max $"
              aria-label="Maximum price"
              aria-invalid={Boolean(priceRange.maxError)}
              data-test="inventory-max-price"
              value={maxInput}
              onChange={onPriceChange("maxPrice", setMaxInput)}
            />
          </div>
          <button
            type="button"
            className="inventory_clear_all"
            data-test="inventory-clear-all"
            disabled={!hasActiveFilters}
            onClick={clearAll}
          >
            Clear all
          </button>
          {(priceRange.minError || priceRange.maxError) && (
            <div
              className="inventory_filter_error"
              role="alert"
              data-test="inventory-filter-error"
            >
              {priceRange.minError || priceRange.maxError}
            </div>
          )}
        </div>
        <div id="inventory_container" role="main">
          <div>
            <div
              id="inventory_container"
              className="inventory_container"
              data-test="inventory-container"
            >
              {inventoryList.length === 0 && (
                <p className="inventory_empty" data-test="inventory-empty">
                  No products match your search or filters.
                </p>
              )}
              <div className="inventory_list" data-test="inventory-list">
                {inventoryList.map((item, i) => {
                  return (
                    <InventoryListItem
                      key={item.id}
                      id={item.id}
                      image_url={
                        isProblemUser() || (isVisualFailure && i === 0)
                          ? "sl-404.jpg"
                          : item.image_url
                      }
                      name={item.name}
                      desc={item.desc}
                      price={isVisualFailure ? randomPrice() : item.price}
                      isTextAlignRight={isVisualFailure && i > 1 && i < 4}
                      missAlignButton={isVisualFailure && i === 5}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      <SwagLabsFooter />
    </div>
  );
};

export default withRouter(Inventory);
