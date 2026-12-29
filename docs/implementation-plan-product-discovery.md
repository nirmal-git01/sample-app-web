---
# ðŸ—¾ Technical Implementation Plan: Product Discovery (Enhanced Search, Sort & Filter)

## 1. Executive Summary & Strategy
- Introduce a first-class "Product Discovery" experience on the product listing page with search, sorting, and filtering.
- Persist all discovery state in the URL (query params) so results are shareable, bookmarkable, and restorable on refresh.
- Design the implementation as a small, testable pipeline:
  1) read url state â†’ parse params
  2) derive in-memory view model (filter + search + sort)
   3) bound to UI
  4) write back to URL on change
- Default to client-side operations (for simplicity and demo value); keep abstractions so it could move to API-side later.

> Jira: Not created yet (bulk-create failed in this environment). When tickets exist, update this doc to reference COSPACE-.. keys.

---

## 2. Phased Rollout & Sprint Sequencing

### Phase 1 / Sprint 1 (Foundation & State Model)
*Top goal:* extract and normalize the discovery state model, and wire it to URL query params.

1) Repository discovery (code locations to touch)
- Locate the product listing page (typically `/src/pages/...` or `/src/pages/catalog` depending on routing).
- Identify where products are fetched/stored (context/reducer, local state, or service call).
- Identify the product schema (name, description, category, price, stock/availability.).

ÚHYš[™HH\ØÛÝ™\žHÝ]HÚ\CB‹HÜ™X]HH\KÛ[Ù[ZÙNƒBˆÃBˆ^Ü\H›ÙXÝ\ØÛÝ™\žTÝ]HHÃBˆNˆÝš[™ÎÈËÈÙX\˜Ú]Y\žCBˆÛÜˆ	ÜšXÙWØ\ØÉÈ	ÜšXÙWÙ\ØÉÈ	Û˜[YWØ\ØÉÎÃBˆØ]YÛÜšY\ÎˆÝš[™Ö×NÃBˆZ[”šXÙOÎˆ[X™\ŽÃBˆX^šXÙOÎˆ[X™\ŽÃBˆ[”ÝØÚÎˆ›ÛÛX[ŽÃBˆNÃBˆB‹HYš[™HY˜][Îˆ[\HKY˜][ÛÜ
K™Ëˆ˜[YWØ\ØÈÜˆ\XÝ\œ™[™Z]š[ÜŠK[\HØ]YÛÜšY\Ë[”ÝØÚÏY˜[ÙK›ÈšXÙH˜[™ÙKƒBƒBŒÊHT“]Y\žH\˜[\È\œÙKÝÜš]H][]Y\ÃB‹HY][]Y\ÈÈ›Ý[™]š\Ý]H8¡$È]Y\žH\˜[\ÎƒBˆH\œÙQ\ØÛÝ™\žT\˜[\ÊÙX\˜Ú\˜[\ÊNˆ›ÙXÝ\ØÛÝ™\žTÝ]XBˆHÔÙX\˜Ú\˜[\Ê›ÙXÝ\ØÛÝ™\žTÝ]JNˆT“ÙX\˜Ú\˜[\ØB‹H\˜[H™Z]š[ÜŽƒBˆHNˆÝš[™È
Z[ˆ[ˆˆ™Y›Ü™H\Z[™Èš[\ŠCBˆHÛÜˆ[[CBˆHØ]ˆ™\X]Y\˜[HÜˆÛÛ[XH\Ý
ÚÛÜÙHÛ™KØÝ[Y[
CBˆHZ[”šXÙKÛX^šXÙNˆ\œÙH\È›Ø]YÛ›Ü™H[˜[YBˆH[”ÝØÚÎˆYKÙ˜[ÙCB‹H[˜ÛYHHÙ[™\˜[[NˆYˆHÝ]H\]X[ÈY˜][Ë[YHH]Y\žH\˜[\ÈÈÙY\T“ÛX[‹ƒBƒBˆÈÈÈ\ÙHˆÈÜš[ˆ
ÛÜ™H\Ý[™ÈV
CBŠ•ÜÛØ[ŠˆÚ\ÙX\˜Ú
ÈÛÜÛÛ›ÛÈÚ]\œÚ\ÝY]Y\žH\˜[\È[™ÛÜœ™XÝÛÛ\ÜÚ][ÛˆÜ™\‹ƒBƒBŒJHÙX\˜ÚRH
ÈX›Ý[˜ÙCB‹HYHÙX\˜Ú[œ]ÈH\Ý[™ÈXY\‹ƒB‹H[\[Y[X›Ý[˜ÙH
Ì\ÊH\Ú[™ÈHÛÚÈ
K™Ëˆ\ÙQX›Ý[˜ÙY
HÜˆHYÚÙZYÚ][ƒB‹H\]HT“\˜[\È\ÈHÛÝ\˜ÙHÙˆ]ƒBˆH\H8¡¤ˆØØ[ÛÛ›ÛY[œ]Ý]CBˆHY\ˆX›Ý[˜ÙH8¡¤ˆÙ]ÙX\˜Ú\˜[\ØÈ\]HOXBˆH\Ý[ˆÈT“Ú[™Ù\ÈÛÈ˜XÚËÙ›ÜØ\™ÛÜšÜÃB‹HÙX\˜ÚØÛÜNˆ˜[YH
Y˜][
HÜˆ˜[YJÙ\ØÜš\[Ûˆ
›YÈšXHÛÛœÝÜˆ›ÜÈØÝ[Y[XÚ\Ú[ÛŠKƒBƒB¶’6÷'BT’
- Add a sort dropdown (e.g. `Select` or `native select`).
- Supported sorts:
  - name_asc
  - price_asc
  - price_desc
- Update URL `sort=` on change.
- Stable sort: for equal values, preserve original order (to avoid flicker in UI.).

3) Filter Pipeline (model only)
- Implement a pure function:
  ```ts
  export function deriveViewModel(products, discoveryState) {
    // 1) filter: category, price range, inStock
    // 2) search: q (if len >= 2)
    // 3) sort: apply last
  }
  ```
- This becomes the testing focus for unit tests.


### Phase 3 / Sprint 3 (Filter Panel & Testing)
* expected most visible UI changes *

1) Filter Panel UI (desktop + mobile)
- Desktop: left rail panel with category checkboxes, "In stock only" toggle, and price range inputs.
- Mobile: collapsible accordion below header or a sliding drawer. (Decision: start with accordion to avoid focus-trap complexity, unless a drawer is already in use.)
- Category values: derive unique categories from product list (or use a const category list if it's fixed in the app).
- On any filter change, update URL params:
  - `cat=` (repeat cat param or comma list â€“ document one approach)
  - `minPrice=`, `maxPrice=` if set
  - `inStock=true` when toggled

2) Active Filter Chips + Clear-All
- Show an "Active filters" bar above the grid with removable chips for: q, sort, categories, price range, inStock.
- "Clear all" resets to defaults and clears query params.

3) Accessibility
- Labled controls (search input label, sort select label, checkbox labels).
- Focus order: header controls â†’ filter controls â†’ grid content.
- Chips removal buttons must have accessible names (e.g. "Remove category Food").

24) Testing (Unit + E2E)
- Unit tests (Jest) for:
  - parse/write query params round-trip
  - filter composition (AND behavior)
  - sort correctness and stability
  - debounce hook behavior
- E2E (Playwright):
  - search updates the grid and persists in URL changes
  - sort change updates order
  - filters apply and persist in URL (refresh restores)
  - clear-all removes params

---

## 3. Technical Dependencies & Risk Management

### Dependencies
- React Router (query params): use `useSearchParams` or equivalent hook.
- Testing: Jest (already present), Playwright (already present).
- UI. components: prefer existing styling patterns in repo (CSS/CSS modules/etc.).

## Risks and mitigations
- Risk: URL param complexity (esp. multi-select categories)
  - Mitigation: standardize on repeated params (`cat=A&cat=B`) for simple parsing and readability.
- Risk: Performance on large catalogs
  - Mitigation: debounce search, memo derivedViewModel with `useMemo`, optionally virtualize grid if needed (out of scope initially).
- Risk: Responsive UI
  - Mitigation: start with collapsible panel and responsive layout testing.

22 Rollback Strategy
- The feature can be introduced behind a flag (e.g. `VITE_FEATURE_PRODUCT_DISCOVERY=true`) for gradual rollout.
- If any issue occurs, disable the flag to return to the prior behavior without a code revert.
