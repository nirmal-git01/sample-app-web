# 🗸 Technical Implementation Plan: Inventory Discovery (Search, Filter, Sort)

> Repo: `nirmal-git01/sample-app-web`
> Scope: Enhancement #1 – Global Search + Filter + Sort for Inventory Listing
> Jira: COSPACE (enhancement request approved in chat; no existing tickets found via API search at time of writing).

---

## 1. Executive Summary & Strategy

This enhancement adds first-class discovery capabilities to the Inventory page (`/inventory`):

- Search (keyword) with debounce and URL persistence.
 - Filters: category (multi-select) and price range (min/max).
 - Sort: price low-to-high, price high-to-low, name A-Z, and a default.
 - Shareable state: all query state is encoded in URL query params (refresh/copy link preserves it).

**Strategy:**

- Implement query-state as the single source of truth (in URL), with a thin hook that parses/validates/serializes it.
- Keep filter/sort/search implementation client-side first.
- Add tests at three levels: unit (parse/serialize + pure filter/sort), component (Inventory), end-to-end (Playwright).
- History management: replace on typing (vs push on discrete actions like sort changes).

---

## 2. Phased Rollout & Sprint Sequencing

Note: No concrete JIRA keys are available from COSPACE search at time of writing. This plan is ready to pin to tickets once created.

### Phase 1 / Sprint 1 (Foundation & Query State)

**Goal: query param model + safe parsing/serialization**

1) Design a query schema and wire it to the Inventory page.
6) Introduce a central hook: `useInventoryQuery()` that:
  - parses query params from React Router
  - validates and coerces values (`search`, `category[]`, `minPrice`, `maxPrice`, `sort`)
  - serializes back to a canonical query string
  - exposes setter helpers (setSearch, setFilters, setSort, clearAll) with correct history semantics

3) Implement pure functions to enable unit testing:
- `parseInventoryQuery(searchParams)`
- `serializeInventoryQuery(query)`
- `applyInventoryQuery(items, query)` (filter + sort)

**Expected code locations:**
- `src/pages/Inventory.jsx`: wire hook, render new controls, use filtered/sorted list.
- `src/utils/inventory-query.js` (new): parse/serialize + apply functions.

**Tests:**
- Jest: unit tests for parse/serialize + apply.
- Component test: controls update URL; URL initializes controls.

### Phase 2 / Sprint 2 (UI, Debounce, US)

**Goal: Shippable search + basic filter/sort UX**

- Search input on Inventory header
  - debounce 300ms and use history replace while typing
  - case-insensitive match on name + description (if available)

 - Sort dropdown: name A-Z, price asc, price desc
  - stable sort with tiebreaker on original index
  - safe handling of missing prices

- Filters: category multi-select + price min/max
  - "Clear search/filters" button resets to defaults + URL clean

- Empty state: "No results" with clear-all action

### Phase 3 / Sprint 3 (Hardening, A12ys, Testing)

**Goal: production-ready behavior with test coverage**

- Accessibility: labeled controls, keyboard navigation, accessible names.
- Testing:
  - Unit: parse/serialize + applyInventoryQuery
  - Component: Inventory page control integration
  - Playwright e2e: apply search/filters/sort, refresh persistence, open shareable URL

---

## 3. Technical Dependencies & Risk Management

### Dependencies

- React Router v7 query param APIs (useSearchParams/navigate).
 - Inventory data source (client-side apply assumes data is available in-memory/one fetch).

### Risks & Mitigations

- URL churn/history spam: mitigate with debounce + replace on typing.
- Perf on large lists: memoize filter/sort, consider server query later.
 - Invalid query params: strict validation and fallback to defaults + unit tests.
- Mobile layout constraints: responsive stacking or collapsible filter panel.

---

## 4. Definition of Done (DoD) / Validation Checklist

- [] Search added with debounce and URL persistence.
- [] Filters: category + price min/max with invalid input safe.
- [] Sort added with stable results.
 - [] Clear-all resets state and URL without errors.
- [] No-results empty state present and accessible.
 - [] Unit tests pass (parse/serialize + apply).
- [] Playwright e2e pass for shareable URL + refresh persistence.
