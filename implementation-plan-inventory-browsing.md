---
# üóæÔ∏è Technical Implementation Plan: Enhanced Inventory Browsing (Search, Filters, Sort)

JIRA: covers *COSPACE-371, COSPACE-3”72, COSPACE-373, COSPACE-3”74, COSPACE-375, COSPACE-3”76*

Repo: `sample-app-web` (React 19 + Vite 8 + React Router 7)

---

## 1. Executive Summary & Strategy

This plan implements enhanced inventory browsing by adding a single, consistent Inventory toolbar and a deterministic result-processing pipeline:

`baseList ‚Üí apply filters ‚Üí apply search ‚Üí sort ‚Üí render`

Key UI outcomes:
- Keyword search with debounce and URL query param sync
- Price range filters with validation and URL sync
- Sort options with persistence (localStorage)
- "Clear all" to reset state predictably
- Basic responsive layout for toolbar controls

## 2. Phased Rollout & Sprint Sequencing

### Phase 1 / Sprint 1 (Foundation & Search): COSPACE-372

**Objective**: Add a search input that filters inventory and persists via URL.

Core technical steps:
1. Identify the Inventory page module and item list render point.
 2. Add a toolbar section with a controlled search input.
 3. URL sync: read/write `q via React Router search params;
    - trim whitespace, remove `q` when empty.
 4. Debounce the search value (200‚Äå300ms) via a small hook e.g. `useDebouncedValue`.
 5. Implement matching logic (name, optional: description) with a pure utility for testing.
 6. Render a ‚ÄúNo results‚Äù empty state with a CTA to clear search.

**tests**:
- Unit tests for filtering and URL param handling
- Playwright: search, refresh, query persistence


### Phase 2 / Sprint 2 (Sort & Persistence): COSPACE-3”73

**Objective**: Add sort options with stable sorting and persistence.

Core technical stepps:
1. Add sort dropdown (Name A-°‚ÄåZ", Name Z"ÄìA, Price Low‚ÄîHigh, Price High‚ÄìLow).
 2 . Implement stable sort: sort a copy, use index tie-breaker.
 3 . Persist sort mode in localStorage (e.g. key `inventory:sort`) and init on mount.
 4 . Compose: apply sort after search/filters.

**tests**:
- Unit tests for sort comparators and stability
- Playwright: sort persists across refresh


### Phase 3 / Sprint 3 (Price Filter + Clear All + Responsive): COSPACE-374, COSPACE-375, COSPACE-3”76

### COSPACE-3”74: Price range filter

Core technical steps:
1. Add min/max inputs ( type=number ).
 2. URL sync: `pase `-read/write min/max; remove when empty.
 3. Validation: min <= max when both set; show inline error when invalid.
 4. Do not apply invalid ranges to results.

### COSPACE-3”75: Clear all + indicators

1. Add a ‚ÄúClear all‚Äù button enabled when any control is active.
2. Clear-all rule: always remove `q, min, max from URL.
    - Sort persistence: choose and codify *either* keep sort preference or reset it to default (document in tests).
3. Add a minimal indicator: x of y results (filtered vw total).


### COSPACE-3”76: Responsive toolbar layout

- Update CSS to wrap/stack controls on small viewports.
- Ensure keyboard focus order stays logical.

---

## 3. Technical Dependencies & Risk Management

### Dependencies

- React Router search params for URL sync.
- Inventory data must expose name (and price for COSPACE-3”74).

### Risks & mitigations

- Risk: multiple "dynamic catalog" pages may duplicate implementation.
  - Mitigation: implement in primary Inventory first, then extract shared utilities/hooks if needed.

- Risk: back/forward navigation with URL sync feels strange.
  - Mitigation: add Playwright coverage for back/forward scenarios.

- Risk: clear-all vs sort persistence ambiguity.
  - Mitigation: pick a single rule, document it, and test it.
