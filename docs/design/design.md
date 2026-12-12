# CryptoTracker — Product UI Revamp Design System

> **Document status:** Design specification for the upcoming visual revamp  
> **Repository baseline audited:** `main` at `5c6f77acd8d71de336b57f47531da3cf0bf7c3b6`  
> **Scope:** Presentation-layer redesign, new global header, new footer, all existing pages, modal and floating layers, responsive layouts, light/dark visual tokens, iconography, and motion.  
> **Implementation status:** Documentation only. No application code or product behavior is changed by this document.

---

## 1. Product intent

CryptoTracker is a cryptocurrency market-monitoring interface for scanning ranked assets, discovering trending coins, maintaining a personal watchlist, and inspecting an individual asset's market data and history.

The revamp should make the application feel like a polished financial analytics product: focused, precise, calm under high information density, and visually distinctive without relying on generic crypto visual tropes.

### 1.1 Design goals

- Establish one coherent visual language across all routes and shared components.
- Make financial data easy to scan, compare, and interpret.
- Introduce a completely redesigned global header and a new footer.
- Redesign the Top Coins, Trending, and Saved Coins experiences.
- Redesign the existing Asset Detail Modal and all floating layers.
- Provide complete visual specifications for both light and dark appearances.
- Make mobile layouts intentional rather than compressed desktop layouts.
- Standardize spacing, typography, borders, radii, elevation, and interaction states.
- Use the approved Option B brand palette consistently.
- Preserve existing business logic, API behavior, state, and working interactions.

### 1.2 Non-goals and scope boundaries

This is a visual redesign, not a product-feature rebuild.

Do not use the redesign as a reason to:
- Replace CoinGecko or change API endpoints.
- Rewrite Redux Toolkit or RTK Query state management.
- Change search, sorting, pagination, currency, or watchlist business rules.
- Change data calculations or API response mapping.
- Replace Recharts with another charting library.
- Add authentication, portfolios, trading, alerts, or unsupported product sections.
- Add unapproved navigation destinations.
- Change route paths.
- Install or upgrade dependencies during the documentation or visual-implementation phases without a separately approved requirement.

New presentation components are in scope. The new header and footer are explicitly in scope. New product capabilities are not.

### 1.3 Preservation rule

Keep the existing behavior and data flow intact while changing the UI structure and styling. When the repository audit reveals that an interaction described in an earlier product brief is not actually wired in the code, record it as a discrepancy rather than silently presenting it as an existing feature. Resolve such discrepancies as separate product decisions before implementation.

---

## 2. Existing application audit

The following describes the code inspected on the repository's main branch. It is the baseline for the redesign, not a statement that every behavior is already complete.

### 2.1 Verified technology stack

| Area | Existing implementation |
|---|---|
| UI framework | React 19 |
| Build tooling | Vite 6 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 with the Vite integration |
| Global state | Redux Toolkit 2 and React Redux |
| API/data fetching | RTK Query |
| HTTP/data source | CoinGecko API through an environment-configured base URL |
| Charts | Recharts 2 |
| Motion | Motion for React, imported from `motion/react` |
| Existing icons | React Icons |
| Search debounce | use-debounce |
| Browser persistence | localStorage for saved coins |

The current package manifest does **not** include AnimateIcons. This document defines the target icon direction, but package installation and exact export verification belong to the implementation phase.

### 2.2 Current source structure relevant to the redesign

| Path | Responsibility |
|---|---|
| `src/App.jsx` | Redux provider, router, global navigation, three routes, globally mounted asset modal |
| `src/main.jsx` | App entry point and global background wrapper |
| `src/index.css` | Tailwind import and existing aura/glow animation utilities |
| `src/app/store.js` | Redux store and RTK Query middleware |
| `src/features/filterSlice.js` | Currency, sort, page, page size, search query, active section, selected asset |
| `src/features/savedCoinsSlice.js` | Saved-coin toggle and localStorage persistence |
| `src/services/api.js` | CoinGecko RTK Query endpoints and retry behavior |
| `src/components/Navbar.jsx` | Existing global navigation and mobile drawer |
| `src/components/Logo.jsx` | Existing logo mark and wordmark |
| `src/components/CoinTable.jsx` | Top Coins page, filters, search, table, pagination, toast |
| `src/components/Searchbar.jsx` | Debounced search and autocomplete |
| `src/components/Loader.jsx` | Existing loading indicator |
| `src/components/Toast.jsx` | Saved/removed feedback toast |
| `src/pages/Trending.jsx` | Trending assets and responsive card grid |
| `src/pages/SavedCoin.jsx` | Saved Coins desktop table and mobile cards |
| `src/pages/DetailsCryptoModal.jsx` | Global asset detail overlay and historical chart |
| `src/pages/Background.jsx` | Existing global dark/red background treatment |
| `src/pages/Error.jsx` | Error-page component; not currently registered as a route |

### 2.3 Current route and shell architecture

The current routed views are:

| Route | View |
|---|---|
| `/` | Top Coins / main market table |
| `/trending` | Trending Coins |
| `/savedcoins` | Saved Coins / watchlist |

The current app shell renders the existing Navbar, then the route content, then the globally mounted DetailsCryptoModal. The modal is rendered through the `modal-root` portal in `index.html`.

There is currently no footer component and no theme switcher or theme preference implementation. The current background wrapper applies a dark red/black visual treatment around the app.

### 2.4 Existing functionality inventory

| Feature | Verified behavior to preserve |
|---|---|
| Primary navigation | Top Coins, Trending, Saved Coins |
| Market data | CoinGecko market data through RTK Query |
| Currency on Top Coins | INR, USD, EUR, GBP options |
| Market row limit | 10, 20, 50, or 100 |
| Sorting | Market cap ascending/descending and volume ascending/descending |
| Main table | Rank, asset, price, volume, market cap, 24-hour change, bookmark |
| Search | Debounced by 300ms; queries CoinGecko search endpoint |
| Search suggestions | Displays up to eight matching assets with icon, name, ticker, and rank |
| Asset selection | Selecting a search suggestion or clicking an asset name sets the selected asset and opens the global detail modal |
| Trending | Uses CoinGecko trending search results |
| Trending currency | INR, USD, EUR, GBP, and JPY are currently present in the Trending selector |
| Trending cards | Asset identity, rank, price, 24-hour movement, market cap, BTC price, bookmark action |
| Saved Coins | Saved assets are stored in localStorage and deduplicated by asset ID |
| Watchlist views | Desktop table and mobile card layout |
| Saved-coin removal | Remove action toggles the saved state and triggers feedback |
| Asset detail | Asset identity, rank, current price, market statistics, supply metrics, performance periods |
| Historical chart | Recharts line chart with time periods 1, 7, 14, 30, 90, and 365 days |
| Chart metric | Prices, market caps, and total volumes |
| Modal closure | Close control and outside-click closure are currently implemented |
| Feedback | Toast for saving/removing a coin |
| Loading | Existing loading component and content skeletons in the detail modal |

### 2.5 Audit discrepancies and implementation cautions

These are important because the redesign must not misrepresent existing functionality.

| Area | Audit finding | Design/implementation handling |
|---|---|---|
| Theme support | No theme state, theme toggle, persisted preference, or complete light-theme CSS is present. | Define both theme token sets in this document. Theme switching itself requires an explicit implementation decision and must not be described as existing behavior. |
| Footer | No footer is currently mounted. | Design a new footer as part of the new application shell. Keep its content limited to real product destinations and verified attribution. |
| Trending detail action | Trending cards currently expose a bookmark control but no card click handler that opens the asset detail modal. | Do not claim this is currently functional. A card-to-detail interaction must be separately approved if desired. |
| Trending refresh | The UI says updates occur every five minutes, but the inspected RTK Query hook does not configure a five-minute polling interval. | Preserve the current display only after confirming the intended product behavior. Do not silently change polling behavior as a styling task. |
| Saved currency | Saved Coins currently formats monetary values with a dollar symbol rather than reading the shared currency selection. | Treat consistent currency behavior as a known product/data-formatting issue. Do not silently rewrite currency logic in a visual-only task. |
| Top Coins currency formatting | The visible symbol logic distinguishes INR from all other currencies, so EUR/GBP may display an incorrect symbol even though the API query receives the selected currency. | Record as a functional formatting issue for a separate fix; do not disguise it through styling. |
| Search and row interaction | The asset name is wired to open the modal. The full table row has a pointer cursor but is not wired as a click target. | Make the actual clickable target visually clear. Do not imply the entire row is interactive unless that handler is deliberately added. |
| Modal keyboard behavior | Close button and outside mouse click are implemented. Escape handling and focus trapping are not evident in the inspected component. | Document accessible modal expectations. Treat additional keyboard/focus behavior as an accessibility implementation improvement, not an existing feature. |
| Error route | An Error component exists but is not registered in the current Routes tree. | Document a reusable error-state visual pattern without claiming a new route exists. |
| Background | The current global background is a decorative dark red/black gradient/noise treatment. | Replace the visual treatment with theme-aware neutral surfaces during the revamp; do not preserve the old red aura styling as a brand requirement. |
| Icon package | React Icons is installed; AnimateIcons is not. | Prefer the AnimateIcons Lucide collection for the new design direction, but verify installation and exports before using it in code. |

---

## 3. Design philosophy and visual direction

### 3.1 Approved brand direction — Option B

**Sumi Charcoal · Celadon Porcelain · Persimmon Laser**

| Brand color | HEX | Role |
|---|---|---|
| Sumi Charcoal | `#232225` | Core brand foundation and primary text |
| Celadon Porcelain | `#58D4C5` | Primary brand accent and selected/interactive emphasis |
| Persimmon Laser | `#FF5E1F` | Secondary accent for restrained emphasis |

The product should feel:
- Premium, but not luxurious to the point of being decorative.
- Technical, but not cyberpunk.
- Data-dense, but not cramped.
- Confident, but not aggressive.
- Modern, but not trend-dependent.

Do not use purple/violet, pink, or neon styling as secondary brand directions. Avoid glassmorphism, glowing borders, oversized gradients, decorative grid backgrounds, and excessive blur. Use clean surfaces, clear typography, crisp borders, and restrained shadows.

### 3.2 Core design principles

1. **Data first:** financial numbers and asset identity are the primary content, not decoration.
2. **Clear hierarchy:** page title, controls, data, and supporting information must have distinct visual priorities.
3. **Consistent system:** the same component should not look unrelated across different routes.
4. **Intentional density:** fit useful information without sacrificing legibility.
5. **Meaningful color:** color communicates brand, selection, or financial state; it is not decoration.
6. **Responsive by design:** each layout must be considered at mobile, tablet, and desktop sizes.
7. **Motion with purpose:** transitions clarify a state change or provide feedback.
8. **Preserve behavior:** visual restructuring must not alter the data and state contracts.

---

## 4. Color architecture

Create semantic tokens rather than scattering raw HEX values through components. Use the same token names in both themes so component styles do not need separate theme-specific logic.

### 4.1 Dark theme foundation

| Semantic token | Value | Intended use |
|---|---|---|
| App background | `#171719` | Main page canvas |
| Surface / primary | `#232225` | Main cards, controls, modal surface |
| Surface / secondary | `#29282C` | Nested panels, table header, secondary blocks |
| Surface / elevated | `#302F34` | Dropdowns, popovers, elevated cards |
| Surface / hover | `#36343A` | Hovered rows and controls |
| Text / primary | `#F2F2F2` | Main headings and financial values |
| Text / secondary | `#A7A6AA` | Supporting labels |
| Text / muted | `#85838A` | Tertiary metadata; verify contrast for each usage |
| Border / default | `#414046` | Card and control boundaries |
| Border / subtle | `#333237` | Dividers and low-emphasis separators |
| Brand / primary | `#58D4C5` | Selected states, active icons, key brand emphasis |
| Brand / primary-soft | `#193B38` | Selected/active background |
| Brand / primary-foreground | `#232225` | Text on Celadon-filled controls |
| Brand / secondary | `#FF5E1F` | Secondary actions and limited emphasis |
| Brand / secondary-foreground | `#232225` | Text on Persimmon-filled controls |
| Focus ring | `#58D4C5` | Keyboard focus indicator |

Dark surfaces must remain neutral charcoal. Do not tint every panel teal or orange.

### 4.2 Light theme foundation

| Semantic token | Value | Intended use |
|---|---|---|
| App background | `#F6F7F8` | Main page canvas |
| Surface / primary | `#FFFFFF` | Main cards, tables, controls |
| Surface / secondary | `#F0F2F4` | Nested panels and table header |
| Surface / elevated | `#FFFFFF` | Dropdowns, popovers, modal |
| Surface / hover | `#F4F6F7` | Hovered rows and controls |
| Text / primary | `#232225` | Main headings and financial values |
| Text / secondary | `#62666E` | Supporting labels |
| Text / muted | `#747A82` | Tertiary metadata; verify contrast for each usage |
| Border / default | `#E2E5E9` | Card and control boundaries |
| Border / subtle | `#ECEEF0` | Dividers and low-emphasis separators |
| Brand / primary | `#0B756D` | Small accent text, icons, links, focus states |
| Brand / primary-soft | `#DDF5F1` | Selected/active background |
| Brand / primary-fill | `#58D4C5` | Filled primary controls where dark text is used |
| Brand / primary-foreground | `#232225` | Text on Celadon-filled controls |
| Brand / secondary | `#C74313` | Small accent text and secondary icon emphasis |
| Brand / secondary-fill | `#FFEDE5` | Restrained secondary surface |
| Brand / secondary-foreground | `#232225` | Text on secondary filled controls |
| Focus ring | `#0B756D` | Keyboard focus indicator |

The original Celadon and Persimmon remain the recognizable brand colors. Darker light-theme tones are supporting accessible variants for text and small icons; do not replace the core brand palette with them.

### 4.3 Financial status tokens

Financial meaning must remain separate from the brand palette.

| Status | Light foreground | Light surface | Dark foreground | Dark surface |
|---|---|---|---|---|
| Positive / success | `#087B50` | `#E7F5ED` | `#63D6A6` | `#15372B` |
| Negative / danger | `#B93845` | `#FCEBED` | `#F1848A` | `#3C2025` |
| Warning | `#8A5A08` | `#FFF3D8` | `#E9B968` | `#3B301D` |
| Information | `#1D63A5` | `#EAF3FC` | `#82B8E8` | `#1E3042` |
| Neutral | `#62666E` | `#F0F2F4` | `#A7A6AA` | `#302F34` |

Use positive and negative colors for 24-hour movement and performance values. Always include a sign, arrow, or textual label where appropriate; never rely on color alone.

Do not use Celadon as the only positive-status signal. Celadon communicates the brand and interaction state; success green communicates financial direction.

### 4.4 Chart palette

Use a restrained, distinguishable palette:
- Primary series: Celadon in dark mode; dark teal in light mode.
- Secondary series: Persimmon, used only when a second metric must be differentiated.
- Supporting series: muted blue, warm gold, and neutral slate as required by the chart.
- Positive/negative performance: semantic success/danger colors.
- Gridlines: subtle neutral border token.
- Axis labels: secondary text token.
- Tooltip: elevated surface with a clear border and high-contrast values.

Do not create chart series that differ only by opacity. Test distinguishability in both themes.

### 4.5 Contrast and accessibility rules

Target WCAG 2.2 AA:
- Normal text: at least 4.5:1.
- Large text: at least 3:1.
- Essential graphical controls, boundaries, and meaningful chart indicators: at least 3:1 where applicable.

Important pairing rules:
- Use Sumi Charcoal text on Celadon-filled controls.
- Use Sumi Charcoal text on Persimmon-filled controls.
- Use dark teal and dark orange for small accent text in light mode.
- Do not place Celadon text on Persimmon surfaces or Persimmon text on Celadon surfaces.
- Do not use muted text tokens for important values without verifying their contrast on the actual surface.
- Check borders and focus rings against adjacent surfaces, not just against the page background.

Record verified contrast ratios during implementation when final component pairings are chosen. Do not claim a pairing passes based on visual appearance alone.

---

## 5. Typography system

The current project does not define a product-specific typeface. Prefer a clean system sans-serif stack initially; do not add a font dependency as part of this documentation task.

### 5.1 Font roles

| Role | Desktop guidance | Mobile guidance | Weight |
|---|---:|---:|---:|
| Page title | 30–34px | 26–30px | 650–700 |
| Section heading | 20–24px | 18–22px | 600 |
| Card heading | 16–18px | 16–17px | 600 |
| Primary price | 28–36px | 25–30px | 650–700 |
| Table value | 13–14px | 13px | 500 |
| Body | 14–16px | 14–15px | 400 |
| Supporting label | 12–13px | 12px | 400–500 |
| Table header | 11–12px | 11–12px | 600 |

These are starting ranges. Preserve readable hierarchy and avoid making all section headings oversized.

### 5.2 Numerical typography

Financial values are high-priority content:
- Use tabular numerals for prices, volume, market cap, rank, and percentages.
- Align comparable numeric columns consistently.
- Keep currency and numeric values visually connected.
- Use compact formatting only where the current screen already uses it or where the product explicitly approves it.
- Do not truncate critical financial values without an intentional alternative such as a tooltip or secondary full value.
- Use consistent decimal precision for equivalent metrics.
- Do not apply letter spacing to large numerical values.

Suggested font-feature behavior: tabular numbers for data; proportional numbers for general prose.

---

## 6. Spacing system

Use a consistent 4px-based scale. Avoid arbitrary spacing values when a token can express the same intent.

| Token | Value |
|---|---:|
| 2XS | 2px |
| XS | 4px |
| SM | 8px |
| MD | 12px |
| LG | 16px |
| XL | 20px |
| 2XL | 24px |
| 3XL | 32px |
| 4XL | 40px |
| 5XL | 48px |
| 6XL | 64px |

### 6.1 Layout measurements

| Area | Desktop | Tablet | Mobile |
|---|---:|---:|---:|
| Global content max width | 1280px | fluid | fluid |
| Page horizontal gutter | 28–32px | 24px | 16px |
| Narrow mobile gutter | — | — | 12px only when required |
| Page top spacing below header | 32px | 28px | 24px |
| Main section gap | 32px | 28px | 24px |
| Card padding | 20–24px | 18–20px | 16px |
| Table cell horizontal padding | 16–20px | 14–16px | preserve table scroll |
| Control group gap | 12px | 10–12px | 8–12px |

Use one centered page container across all routes. Do not let Top Coins, Trending, and Saved Coins adopt unrelated horizontal alignments.

### 6.2 Density rules

- Dense tables may use tighter vertical spacing than marketing-style cards.
- Page titles must have enough separation from controls.
- Group related filters together.
- Do not put every control inside an individual card.
- Avoid large empty vertical gaps that push useful data below the fold.
- Use consistent spacing between the same component types on every route.

---

## 7. Border, radius, and component shape system

The interface must feel precise and restrained. Avoid overly rounded or pill-heavy styling.

| Component | Radius |
|---|---:|
| Small icon button | 4px |
| Standard button | 5–6px |
| Input and select | 6px |
| Dropdown and autocomplete | 6–8px |
| Status badge | 4px |
| Card | 8px |
| Trending card | 8px |
| Toast | 8px |
| Modal | 10px |
| Mobile full-screen modal | 0px at viewport edges |

Rules:
- Do not make standard buttons pill-shaped.
- Do not apply the same radius to every component.
- Small controls must have tighter corners than large containers.
- Cryptocurrency logos may remain circular because that is the asset-image convention, not a general component radius.
- Use 1px borders for most surfaces.
- Use stronger borders only for focus, selected, or high-priority states.
- Avoid decorative multi-layer borders.

---

## 8. Elevation, surfaces, and z-index architecture

### 8.1 Surface hierarchy

Use surface color and subtle borders before adding shadows.

**Light theme**
- Page canvas: soft neutral.
- Main cards: white with a subtle border.
- Elevated overlays: white with a restrained shadow and defined border.
- Avoid heavy shadows under every card.

**Dark theme**
- Page canvas: deep charcoal.
- Main cards: charcoal.
- Nested panels: a slightly lighter charcoal.
- Dropdowns and modals: elevated charcoal with a visible border.
- Avoid strong glow, luminous edges, and large shadows.

### 8.2 Z-index scale

| Layer | z-index | Notes |
|---|---:|---|
| Background decoration | 0 | Must never block input |
| Page content | 1 | Normal document flow |
| Sticky page-level controls | 10 | Only where required |
| Global header | 20 | Persistent navigation |
| Mobile navigation backdrop | 30 | Below mobile navigation panel |
| Mobile navigation panel | 31 | Above header/content |
| Dropdowns and autocomplete | 40 | Above page content |
| Tooltips and popovers | 45 | Above dropdowns when overlapping |
| Toast notifications | 60 | Visible without covering modal content unnecessarily |
| Modal backdrop | 80 | Covers application shell |
| Modal dialog | 81 | Highest normal application layer |

Implement the scale as named tokens. Do not scatter arbitrary z-index values across components.

### 8.3 Layer relationship

~~~mermaid
flowchart TD
  A[Page background and content] --> B[Sticky header]
  B --> C[Dropdowns and autocomplete]
  C --> D[Tooltips and popovers]
  D --> E[Toast feedback]
  E --> F[Modal backdrop]
  F --> G[Modal dialog]
~~~

The diagram represents intended stacking priority, not a requirement that each layer is always mounted.

---

## 9. New global header and navigation

The header is a new visual design. Preserve the three existing destinations and their current route behavior.

### 9.1 Desktop composition

- Use a centered max-width container aligned with page content.
- Target height: approximately 64px.
- Brand mark and CryptoTracker wordmark on the left.
- Primary navigation grouped in the central or adjacent region.
- Keep navigation labels clear: Top Coins, Trending, Saved Coins.
- Active route must be unmistakable without a large gradient.
- Use a restrained bottom border or subtle surface separation.
- Avoid a tall hero-style header.
- Avoid an oversized logo or multiple accent colors across navigation items.

### 9.2 Navigation states

| State | Appearance |
|---|---|
| Default | Secondary text on neutral surface |
| Hover | Stronger text and subtle surface tint |
| Active | Primary text with a Celadon indicator or soft brand surface |
| Focus-visible | Clear focus ring |
| Disabled | Muted text and no misleading hover affordance |

Use one consistent active-state treatment for all three destinations. Do not give each tab a different gradient or status color.

### 9.3 Mobile header

- Target height: 56–60px.
- Keep the logo mark and a compact menu trigger visible.
- Use a slide-in navigation panel or a compact menu consistent with the audited interaction pattern.
- Preserve access to all three existing routes.
- The mobile navigation panel must have an opaque enough surface for legibility.
- Use a clear close control and accessible menu label.
- Ensure the backdrop and panel follow the z-index system.
- Do not let the menu panel extend behind the safe-area region.
- Close the menu when a navigation item is selected, preserving the current behavior.

### 9.4 Theme control boundary

Both light and dark themes are part of this design system, but the audited application currently has no theme state or theme switcher. Reserve a visually appropriate header position only if the implementation scope separately approves adding a theme control. Do not claim that theme switching or preference persistence already exists.

---

## 10. New global footer

Introduce a footer as part of the redesigned application shell. It is new presentation structure, not an existing component.

### 10.1 Content

Use only verified product information:
- CryptoTracker wordmark.
- Short description focused on cryptocurrency market tracking.
- Links to the existing Top Coins, Trending, and Saved Coins destinations.
- CoinGecko data attribution.
- Copyright line.

Do not invent social media accounts, support addresses, legal claims, pricing pages, documentation pages, or other destinations.

### 10.2 Layout

**Desktop**
- One restrained footer region aligned to the global content container.
- Brand and short description grouped together.
- Existing navigation links grouped separately.
- Attribution and copyright placed in a clear secondary row.

**Mobile**
- Stack content in a natural reading order.
- Keep links at intrinsic width; do not stretch individual text links into oversized blocks.
- Allow link groups to wrap with consistent gaps.
- Keep attribution readable and avoid tiny text.
- Use adequate vertical spacing between groups.

### 10.3 Visual treatment

- Use a subtle top border.
- Keep the footer surface close to the page background.
- Use secondary text for descriptions and attribution.
- Use primary text for the brand.
- Use the brand accent only for intentional links or small emphasis.
- Avoid a large decorative footer panel.

---

## 11. Top Coins — main market page

Route: `/`

### 11.1 Purpose

Provide a ranked, sortable, searchable market table for cryptocurrency discovery and comparison.

### 11.2 Page hierarchy

1. Page introduction.
2. Search and market controls.
3. Market rankings table.
4. Pagination.
5. Feedback toast when a coin is saved or removed.
6. Global footer after the route content.

### 11.3 Page introduction

- Title: Crypto Tracker or the approved Top Coins page title.
- Supporting sentence: Track real-time cryptocurrency market movements.
- CoinGecko attribution as low-emphasis supporting information.
- Keep the title and description aligned to the page container.
- Do not use a rainbow gradient title or a decorative background.

### 11.4 Search and filter toolbar

Controls:
- Currency: INR, USD, EUR, GBP.
- Row limit: 10, 20, 50, 100.
- Sort: Market Cap descending/ascending and Volume descending/ascending.
- Search coins input with clear action.
- Search suggestion panel.

Desktop:
- Place the search field and filter controls in one aligned toolbar.
- Give search enough width for asset names.
- Keep selector widths proportionate to their labels.
- Align controls vertically.
- Avoid stretching every control to equal width when the content does not warrant it.

Mobile:
- Search should occupy the available row width.
- Currency and row-limit selectors can share a two-column row when readable.
- Sort may occupy its own row or wrap naturally.
- Controls must not become taller or wider just because a neighboring item wraps.
- Keep buttons and selectors at intrinsic dimensions unless a full-width field is intentionally required.

### 11.5 Autocomplete

Each result contains:
- Coin image.
- Asset name.
- Ticker.
- Market rank or N/A.
- Hover/focus state.

Panel behavior and presentation:
- Align to the search field.
- Use an elevated surface and clear border.
- Limit visible results to the existing top-eight behavior.
- Allow the results region to scroll.
- Show a searching state and no-results state.
- Show the result-count footer when the current result count exceeds eight.
- Keep asset names truncatable without pushing the ticker or rank outside the panel.
- Use keyboard-visible focus styling.
- On small screens, constrain width to the viewport and avoid clipping.

Preserve the 300ms debounce and existing selected-asset behavior.

### 11.6 Market rankings table

Columns:
- Rank.
- Asset.
- Price.
- Volume.
- Market Cap.
- 24H.
- Bookmark action.

Visual specification:
- Header row uses a restrained secondary surface.
- Header labels use uppercase or compact label styling consistently.
- Asset cell groups icon, name, and ticker.
- Numeric values align consistently, preferably right-aligned.
- Percentage values use semantic financial colors and retain a sign.
- Bookmark action sits in a fixed-width action cell.
- Use subtle row separators.
- Hover should highlight the row without adding glow.
- Selected or focused asset actions must be visible.
- Table row height should prioritize scanability, not oversized padding.

The asset name is the currently verified modal trigger. Do not style the full row as an interactive link unless the click handler is intentionally made part of the implementation scope.

### 11.7 Responsive table strategy

Do not squeeze seven columns into a narrow viewport.

Preferred behavior:
- Retain table semantics.
- Place the table inside a horizontally scrollable viewport on small screens.
- Use a deliberate minimum table width suitable for the data columns.
- Keep asset identity easy to locate.
- Preserve numeric values on one line rather than wrapping digits.
- Ensure the bookmark hit target remains accessible.
- Avoid horizontal page overflow; only the table region may scroll horizontally.
- Add clear edge treatment or a subtle scroll affordance if needed.

A compact mobile row/card alternative may be proposed only if the implementation preserves all fields and the user experience is demonstrably clearer. Do not remove columns simply to make the table fit.

### 11.8 Pagination

- Center or align the pager consistently with the table.
- Previous and Next controls have fixed intrinsic sizing.
- Page number text is supporting information.
- Disabled state must be visibly disabled.
- On mobile, controls may wrap as a group but must not stretch to fill the container.
- Preserve page reset behavior when page size changes.

---

## 12. Trending Coins page

Route: `/trending`

### 12.1 Purpose

Present trending assets in a card grid that supports quick comparison and watchlist actions.

### 12.2 Page hierarchy

1. Page title and concise supporting status.
2. Currency selector.
3. Responsive trending card grid.
4. Toast feedback.
5. Global footer.

### 12.3 Header and currency selector

- Use a clear section title.
- The existing interface includes a Live updates every five minutes label; verify polling behavior separately before presenting it as a guaranteed refresh cadence.
- Keep currency selection near the page heading or as a compact toolbar control.
- Preserve existing selector options, including JPY, unless the product owner separately decides to standardize currencies across pages.

### 12.4 Trending card

Each card displays:
- Rank.
- Asset icon.
- Asset name.
- Ticker.
- Price.
- 24-hour percentage movement with directional arrow.
- Market cap.
- BTC price.
- Bookmark action.

Visual hierarchy:
- Asset identity first.
- Current price as the strongest financial value.
- 24-hour movement as an immediately scannable state.
- Market cap and BTC price as supporting metrics.
- Bookmark action separated from content.
- Rank badge should be compact and not overpower the asset identity.

### 12.5 Grid behavior

| Viewport | Suggested columns |
|---|---:|
| Narrow mobile | 1 |
| Larger mobile / small tablet | 2 |
| Desktop | 3 |
| Wide desktop | 4 |

Use CSS grid with a sensible minimum card width. Cards should not become excessively narrow or stretch into awkwardly tall panels.

### 12.6 Card sizing and wrapping

- Use consistent internal padding.
- Keep asset icons fixed-size.
- Allow long asset names to truncate or wrap within a defined text region.
- Keep the bookmark button anchored to its intended corner.
- Do not allow long content to stretch the bookmark control.
- Use intrinsic sizing for badges and action controls.
- Price values may use tabular numerals and controlled truncation only when the full value remains available.
- Supporting label/value rows should retain clear alignment.
- At narrow widths, allow values to wrap only where it does not damage numeric readability.

### 12.7 Interaction boundary

Bookmark behavior is verified. A trending-card click that opens the Asset Detail Modal is not currently wired in the audited code. Keep the card visually focused on its existing controls unless a separate functional requirement authorizes the detail trigger.

---

## 13. Saved Coins — watchlist page

Route: `/savedcoins`

### 13.1 Purpose

Show assets saved from the market and trending experiences, with the ability to remove them.

### 13.2 Page hierarchy

1. Page title and watchlist icon.
2. Saved assets content.
3. Empty state when no assets are saved.
4. Feedback toast.
5. Global footer.

Do not invent a saved-count metric unless it is explicitly approved and derived from the current saved list.

### 13.3 Desktop table

Columns:
- Rank.
- Asset.
- Price.
- 24H.
- Volume.
- Market Cap.
- Remove action.

Use the same table language as Top Coins:
- Matching table header.
- Matching row height.
- Matching asset identity layout.
- Matching numeric alignment.
- Matching financial status treatment.
- Consistent separators and hover states.

The delete action must remain a separate compact icon button with an accessible label and tooltip.

### 13.4 Mobile cards

The existing application already switches to mobile cards below the medium breakpoint. Retain this responsive pattern but redesign it.

Card content:
- Asset icon, name, ticker, rank.
- Remove action.
- Price.
- 24-hour change.
- Volume.
- Market cap.

Mobile layout rules:
- Header row aligns asset identity and remove action.
- The remove button must retain its own fixed hit target.
- Metric values use a two-column grid where space allows.
- Labels and values must remain associated.
- Cards use consistent padding and gaps.
- Avoid tall decorative cards.
- Do not stretch the remove button when the asset name wraps.
- Allow long asset names to wrap or truncate without disturbing the action control.

### 13.5 Empty state

- Use a restrained bookmark/watchlist icon.
- Heading: No saved coins found.
- Supporting message: Add coins to your watchlist from the market page.
- Keep the empty state visually centered within the content region without forcing a full-screen illustration.
- Do not invent an extra feature or unsupported quick action.
- Use the same semantic colors in both themes.

### 13.6 Currency note

The audited Saved Coins component currently formats currency with a dollar symbol and does not read the shared currency selector. This is a known data-display discrepancy. The visual implementation must not silently claim global currency propagation is already working. Keep the issue documented for a separate functional correction.

---

## 14. Asset Detail Modal

Component: `src/pages/DetailsCryptoModal.jsx`

The modal is globally mounted and rendered into the modal portal. Its visual redesign is a high-priority part of the revamp.

### 14.1 Desktop geometry

- Use a centered modal.
- Suggested maximum width: 1040px.
- Width: calc(100vw - 48px), capped by the maximum width.
- Maximum height: approximately 90vh.
- Use a clear modal header separated from the content.
- Modal content scrolls internally when required.
- Avoid body scroll behind the open modal.
- Use a restrained backdrop.
- Avoid heavy glass blur or glowing borders.

### 14.2 Modal hierarchy

**Asset header**
- Asset icon.
- Name and ticker.
- Rank.
- Close control.

**Primary price region**
- Current price.
- 24-hour change.

**Market statistics**
- Market Cap.
- Volume 24h.
- Circulating Supply.
- Max Supply.

**Performance summary**
- 24h.
- 7d.
- 30d.
- 1y.

**Historical chart**
- Timeframe controls.
- Chart plot.
- Axis labels.
- Tooltip.
- Metric selector.

### 14.3 Desktop content layout

Use a two-column layout:
- Left: primary price, key market statistics, period performance.
- Right: timeframe selector, chart, chart metric selector.

Suggested column ratio: approximately 0.9fr / 1.1fr, adjusted to chart readability.

Keep metric cards compact and consistent. Do not make each statistic card visually dominant.

### 14.4 Metric cards

- Use a subtle secondary surface or a bordered panel.
- Label uses secondary text.
- Value uses primary text and tabular numerals.
- Long values should not overflow.
- Circulating and max supply must remain distinguishable from currency metrics.
- Use consistent card heights where content permits.
- Avoid nested card-in-card styling without a clear hierarchy.

### 14.5 Performance matrix

- Use a compact two-column grid or a single aligned row depending on available width.
- Period label must be clearly separated from the value.
- Positive and negative values use semantic status colors.
- Preserve the percentage sign and precision.
- Do not use Celadon/Persimmon as substitutes for positive/negative meaning.

### 14.6 Chart

Preserve the existing Recharts implementation and all three metrics:
- Prices.
- Market Caps.
- Total Volumes.

Preserve existing time ranges:
- 24H (the current API value is one day).
- 7D.
- 14D.
- 30D.
- 90D.
- 365D.

Visual treatment:
- Plot area has enough height to read the line.
- Gridlines are subtle.
- Axis labels use secondary text.
- Tooltip uses an elevated surface with a border.
- Active data point is visible.
- Chart series uses the theme's chart token.
- Do not use a large decorative gradient under the chart unless it remains restrained and improves readability.
- Chart controls use a compact segmented treatment, not pill-shaped chips by default.

### 14.7 Loading and empty states

- Preserve the existing loading skeleton approach.
- Use skeleton blocks that match the final geometry.
- Avoid flashing a full-screen loader over an already mounted modal.
- Provide a clear no-data state if the API returns no chart points.
- Ensure loading and empty states remain theme-aware.

### 14.8 Mobile modal

Use a full-screen modal presentation on narrow mobile because the content is information-dense.

- Modal fills the viewport and respects device safe areas.
- Header remains visible while internal content scrolls.
- Close control remains easy to reach.
- Content changes to a single column.
- Statistics use a two-column grid where values remain readable.
- Chart uses the full content width with an intentional height.
- Timeframe and metric controls wrap without stretching.
- Avoid horizontal overflow.
- Preserve chart tooltip usability on touch.
- Do not compress the entire desktop two-column layout into a phone-width panel.

On tablet, use a nearly full-width centered modal with one or two columns depending on available space.

### 14.9 Modal interaction and accessibility

Preserve the existing close button and outside-click behavior.

For implementation, also assess:
- Escape-key close.
- Focus placement on open.
- Focus containment while open.
- Focus restoration to the invoking control.
- Correct dialog role and accessible name.
- Reduced-motion behavior.

These keyboard/focus items are accessibility requirements to implement deliberately; they were not verified as present in the current modal.

---

## 15. Shared component system

Create a visual specification for reusable components before individual pages are implemented.

| Component | Required variants/states |
|---|---|
| Global header | Desktop, mobile, active route, menu open |
| Footer | Desktop, mobile |
| Navigation link | Default, hover, active, focus |
| Button | Primary, secondary, tertiary, destructive, disabled, loading |
| Icon button | Default, hover, active, focus, disabled |
| Input | Default, hover, focus, filled, disabled, invalid |
| Search | Idle, focused, typing, loading, results, empty, clearable |
| Select | Default, open, selected, focus, disabled |
| Dropdown | Open, closed, active option, keyboard focus |
| Autocomplete item | Default, hover, focus, selected |
| Data table | Header, row, hover, selected, empty, loading |
| Asset identity | Large, standard, compact |
| Trending card | Default, hover, saved |
| Metric card | Standard, compact |
| Status badge | Success, danger, warning, info, neutral |
| Performance value | Positive, negative, neutral |
| Modal | Desktop, tablet, mobile, loading |
| Tooltip | Default, constrained viewport |
| Toast | Success, removed, error if supported |
| Skeleton | Text, image, metric, chart, table row |
| Empty state | Watchlist empty, no search results, no chart data |

For every component document:
1. Purpose.
2. Dimensions.
3. Padding and gaps.
4. Typography.
5. Radius and border.
6. Light theme appearance.
7. Dark theme appearance.
8. Hover, focus, active, selected, and disabled states.
9. Responsive behavior.
10. Motion behavior.
11. Accessibility requirements.

Do not create redundant component variants without a real use case.

---

## 16. Responsive layout system

Use the project's existing Tailwind default breakpoint conventions unless the audit during implementation identifies a compelling reason to change them.

| Breakpoint | Width |
|---|---:|
| Base / mobile | below 640px |
| sm | 640px and above |
| md | 768px and above |
| lg | 1024px and above |
| xl | 1280px and above |
| 2xl | 1536px and above |

### 16.1 Mobile is a designed layout

Do not treat mobile as a scaled-down desktop layout.

For every page:
- Reconsider content order.
- Reconsider control grouping.
- Reconsider table presentation.
- Reconsider card density.
- Reconsider modal composition.
- Reconsider navigation.
- Keep important actions reachable.
- Retain all important data.

### 16.2 Critical wrapping and intrinsic sizing rules

This is a strict requirement for the redesign.

When text or nearby content wraps to a second line, buttons and controls must retain their intended dimensions.

Do not apply full-width or flex-grow behavior indiscriminately.

Prefer:
- Intrinsic sizing for buttons and badges.
- `width: fit-content` when appropriate.
- `flex: 0 0 auto` or `flex-shrink: 0` for fixed-size controls.
- `min-width: 0` on text containers that must shrink.
- Intentional `flex-wrap`.
- `align-items: flex-start` for wrapped action groups where it improves alignment.
- CSS grid with explicit minimums and `minmax()` for responsive groups.
- Consistent `gap` rather than margin hacks.

Avoid:
- Applying `flex: 1` to every child.
- Applying `w-full` to every button.
- Using `justify-between` for all wrapped rows.
- Letting a button expand because its sibling text wraps.
- Fixed heights that clip two-line text.
- Shrinking icon-only buttons below their intended hit area.
- Allowing numeric values to split digit-by-digit.

Full-width controls are appropriate for the search field or a clearly intentional mobile primary action, not as a blanket rule.

### 16.3 Touch targets

- Aim for 44px minimum hit areas for primary touch controls.
- Icon artwork may be 16–20px while its button hit area remains at least 40–44px.
- Separate adjacent destructive and primary actions.
- Do not rely on hover-only feedback.

### 16.4 Overflow

- No accidental horizontal overflow at page level.
- Table overflow is contained inside the table viewport.
- Long asset names have controlled truncation or wrapping.
- Long currency values remain readable.
- Dropdowns remain inside the viewport.
- Modal content scrolls internally.
- Footer groups wrap naturally.

---

## 17. Iconography — AnimateIcons Lucide direction

Target reference:
- Gallery: https://animateicons.in/
- Documentation: https://animateicons.in/icons/docs

Prefer a consistent Lucide visual language through the AnimateIcons React collection where supported.

### 17.1 Current dependency status

The repository currently has React Icons but does not list `@animateicons/react` as a dependency. This document records a design direction only. Do not install the package during the documentation task.

During implementation:
- Verify the official package instructions.
- Verify the exact icon export names.
- Confirm React 19 compatibility against the package's current published support.
- Use only real documented exports.
- Avoid mixing unrelated icon families.
- Keep a static Lucide fallback for icons that do not need animation.

### 17.2 Icon sizing

| Context | Artwork size |
|---|---:|
| Dense table action | 16px |
| Standard interface | 18px |
| Navigation | 18–20px |
| Card action | 18px |
| Modal close | 20px |
| Large empty state | 32px or larger |

Keep stroke weight visually consistent. Align icons to text baselines and do not enlarge icons merely to fill empty space.

### 17.3 Appropriate animated interactions

- Bookmark: subtle state-change animation.
- Search clear: restrained interaction feedback.
- Menu open/close: controlled transition.
- Refresh: rotation only while refresh is actually happening.
- Theme control: subtle transition if a theme control is approved and implemented.
- Toast feedback: icon state change.
- Dropdown trigger: simple directional state feedback.

Do not animate every icon continuously. Avoid bounce, elastic overshoot, repeated pulsing, or distracting movement.

All icon buttons require accessible labels. Decorative icons should be hidden from assistive technology when their meaning is already provided by adjacent text.

---

## 18. Motion and interaction system

The project already uses Motion for React via `motion/react`. Prefer the existing dependency for page and component transitions rather than introducing another animation library.

### 18.1 Motion principles

- Motion must explain a state change or provide feedback.
- Keep data visible and stable.
- Avoid layout shifts.
- Do not delay interaction completion.
- Do not animate every element on initial page load.
- Prefer opacity and small transform changes.
- Avoid excessive blur, spring bounce, and overshoot.
- Use consistent timing across the application.

### 18.2 Timing scale

| Interaction | Duration |
|---|---:|
| Micro feedback | 100–150ms |
| Hover/focus | 150–180ms |
| Button feedback | 120–180ms |
| Dropdown | 160–200ms |
| Mobile navigation | 180–240ms |
| Modal | 200–260ms |
| Larger content transition | 250–350ms |

### 18.3 Motion patterns

| Pattern | Guidance |
|---|---|
| Page entrance | Small opacity/vertical transition; avoid large movement |
| Card hover | Subtle border/surface change; no exaggerated scale |
| Bookmark toggle | Brief state feedback |
| Dropdown | Short opacity and vertical transition |
| Autocomplete | Fade/short vertical entrance |
| Modal | Backdrop fade and restrained dialog transform |
| Toast | Short entrance/exit without covering core controls |
| Chart | Keep transitions subtle and do not obscure values |
| Loading | Use restrained skeleton shimmer or a calm indicator |

### 18.4 Reduced motion

Respect `prefers-reduced-motion: reduce`.

- Remove nonessential transforms and looping animations.
- Keep state changes immediate or use minimal opacity transitions.
- Do not use animated icon behavior as the only state signal.
- Ensure loaders remain understandable without motion.

---

## 19. Data visualization and financial presentation

The chart and all financial indicators must be legible in both themes.

### 19.1 Number presentation

- Use consistent currency formatting per selected currency.
- Use tabular numerals.
- Keep the negative sign visible.
- Use consistent decimal precision for comparable values.
- Do not truncate values without providing access to the full number.
- Use compact notation only where the screen's data density requires it and the existing behavior/product requirement supports it.

### 19.2 Performance

- Positive values: semantic success color plus a plus sign or upward indicator.
- Negative values: semantic danger color plus a minus sign or downward indicator.
- Neutral values: neutral text.
- Include the time period in the label.
- Keep direction indicators visually adjacent to their value.

### 19.3 Charts

- Keep plot area free from decorative card layers.
- Use subtle gridlines.
- Use readable axis labels.
- Use a high-contrast tooltip.
- Avoid excessive axis ticks.
- Preserve all existing range and metric selectors.
- Handle narrow widths and long currency values.
- Make touch tooltip interactions usable.
- Use semantic colors only when they represent meaning.

---

## 20. Theme architecture and CSS/Tailwind token mapping

The repository uses Tailwind CSS 4 through the Vite plugin and imports Tailwind in `src/index.css`. No separate Tailwind configuration file was present in the audited root listing.

### 20.1 CSS custom property naming

Use semantic names such as:

~~~css
:root {
  --color-background: #F6F7F8;
  --color-surface: #FFFFFF;
  --color-surface-secondary: #F0F2F4;
  --color-surface-elevated: #FFFFFF;

  --color-foreground: #232225;
  --color-foreground-secondary: #62666E;
  --color-foreground-muted: #747A82;

  --color-border: #E2E5E9;
  --color-border-subtle: #ECEEF0;

  --color-brand-primary: #0B756D;
  --color-brand-primary-soft: #DDF5F1;
  --color-brand-primary-fill: #58D4C5;
  --color-brand-secondary: #C74313;

  --color-success: #087B50;
  --color-danger: #B93845;
  --color-warning: #8A5A08;
  --color-info: #1D63A5;

  --color-focus-ring: #0B756D;
}
~~~

Dark theme overrides the same semantic variables:

~~~css
[data-theme="dark"] {
  --color-background: #171719;
  --color-surface: #232225;
  --color-surface-secondary: #29282C;
  --color-surface-elevated: #302F34;

  --color-foreground: #F2F2F2;
  --color-foreground-secondary: #A7A6AA;
  --color-foreground-muted: #85838A;

  --color-border: #414046;
  --color-border-subtle: #333237;

  --color-brand-primary: #58D4C5;
  --color-brand-primary-soft: #193B38;
  --color-brand-primary-fill: #58D4C5;
  --color-brand-secondary: #FF5E1F;

  --color-success: #63D6A6;
  --color-danger: #F1848A;
  --color-warning: #E9B968;
  --color-info: #82B8E8;

  --color-focus-ring: #58D4C5;
}
~~~

This is the token architecture target, not a claim that theme switching already exists. The implementation phase must decide how the theme attribute is controlled and whether a user-facing theme toggle is in scope.

### 20.2 Token groups to define

- Colors.
- Typography and font weights.
- Spacing.
- Radius.
- Border widths.
- Shadows/elevation.
- Z-index.
- Control heights.
- Content widths.
- Breakpoints.
- Motion durations.
- Easing curves.
- Icon dimensions.

### 20.3 Tailwind mapping

Use the Tailwind CSS 4 token mechanism appropriate to the current project. Map semantic CSS variables to reusable theme utilities where practical.

Rules:
- Do not duplicate the same color token in multiple places.
- Do not scatter one-off HEX values across components.
- Do not introduce a large token abstraction for values used only once.
- Prefer semantic tokens for all repeated UI surfaces and states.
- Keep truly data-specific chart values in the chart palette.
- Preserve existing Tailwind v4 and Vite integration unless a separate migration is approved.

---

## 21. Accessibility requirements

- Maintain WCAG 2.2 AA contrast for text.
- Provide visible keyboard focus indicators.
- Do not rely on color alone for positive/negative status.
- Give icon-only controls accessible names.
- Maintain adequate touch targets.
- Use semantic headings in logical order.
- Ensure dropdowns and autocomplete can be navigated with a keyboard.
- Ensure modal focus is managed correctly.
- Avoid motion that cannot be reduced.
- Keep text readable when zoomed.
- Avoid fixed widths that cause content loss at 200% zoom.
- Use meaningful alt text for asset images; decorative images should not create redundant announcements.
- Make disabled controls distinguishable without relying solely on opacity.

---

## 22. Screen and component implementation sequence

The design should be implemented in a sequence that establishes the system before page-specific styling.

1. Semantic light/dark tokens and global base styles.
2. Shared application container and layout primitives.
3. New global header and responsive navigation.
4. New footer.
5. Shared buttons, inputs, selects, badges, icon buttons, cards, and table styles.
6. Top Coins page.
7. Search autocomplete and dropdown layers.
8. Trending page and cards.
9. Saved Coins desktop table and mobile cards.
10. Asset Detail Modal and chart.
11. Toast, loader, skeleton, empty, and error states.
12. Responsive and accessibility verification.

This sequence is a recommendation for the later implementation phase. It does not authorize code changes during documentation creation.

---

## 23. Design consistency checklist

### Brand and themes
- [ ] Option B is the single approved brand direction.
- [ ] Light and dark themes use equivalent semantic tokens.
- [ ] Brand accent and financial status colors have separate meanings.
- [ ] Contrast has been checked on real component pairings.
- [ ] The old red/black aura background is not treated as a required brand element.

### Application shell
- [ ] New header is documented for desktop and mobile.
- [ ] Existing three routes remain represented.
- [ ] Active navigation state is consistent.
- [ ] New footer uses only verified links and attribution.
- [ ] Header, footer, page content, and modal layers align consistently.

### Pages
- [ ] Top Coins includes every current filter and table field.
- [ ] Search and autocomplete states are documented.
- [ ] Trending includes every current card metric and bookmark action.
- [ ] Saved Coins includes desktop and mobile presentations.
- [ ] Empty and loading states are documented.
- [ ] Existing behavior discrepancies remain visible as separate notes.

### Modal and layers
- [ ] Asset header and price hierarchy are clear.
- [ ] Four statistics are documented.
- [ ] Four performance periods are documented.
- [ ] All six chart time ranges are documented.
- [ ] All three chart metrics are documented.
- [ ] Desktop, tablet, and mobile modal behavior is documented.
- [ ] Dropdown, autocomplete, toast, backdrop, and modal z-index are consistent.

### Responsive behavior
- [ ] No accidental page-level horizontal overflow.
- [ ] Data tables have an intentional mobile strategy.
- [ ] Controls wrap without stretching.
- [ ] Icon buttons retain their hit areas.
- [ ] Cards preserve useful content hierarchy.
- [ ] Modal content scrolls within the viewport.
- [ ] Footer groups wrap naturally.

### Motion and accessibility
- [ ] Motion is purposeful and restrained.
- [ ] Reduced-motion behavior is specified.
- [ ] AnimateIcons exports are verified before implementation.
- [ ] Icon-only controls have accessible names.
- [ ] Keyboard focus is visible.
- [ ] Positive and negative values are not communicated by color alone.

### Scope integrity
- [ ] No API, Redux, route, or data behavior was changed as part of visual styling.
- [ ] No unsupported feature was added.
- [ ] No package was installed during the documentation task.
- [ ] The visual implementation can be completed without changing product behavior, except for separately approved audit findings.

---

## 24. Final design direction

CryptoTracker should use a neutral, structured financial interface with Sumi Charcoal as the identity foundation, Celadon Porcelain as the primary interaction accent, and Persimmon Laser as a restrained secondary accent.

The dark theme should feel deep and calm rather than neon. The light theme should feel clean and precise rather than stark. Tables should prioritize scanability, cards should remain compact, charts should communicate market movement clearly, and the modal should present detailed asset information without feeling crowded.

The new header and footer establish the application shell. The three existing routes retain their functionality but receive a consistent redesign. The Asset Detail Modal, autocomplete, dropdowns, toasts, and other floating layers must share the same surface, radius, motion, and z-index rules.

**This document is the single source of truth for the subsequent CryptoTracker visual revamp. Preserve the existing product behavior; redesign the experience around it.**


---

## Implementation foundation — December 2026

The first implementation pass adds the following shared foundations before page-by-page component redesign:

- **Icons:** `lucide-react` is the static, tree-shakeable icon source. `@animateicons/react` supplies selective animated Lucide variants for intentional interaction feedback. Avoid animating every icon or using motion as decoration.
- **Motion:** Continue using the repository's existing `motion` package and `motion/react` imports. Honor `prefers-reduced-motion`.
- **Typography:** Use a restrained editorial hierarchy. Body and data labels stay regular; section titles use medium weight; semibold is reserved for key values and concise emphasis. Avoid blanket bold headings, oversized display typography, and dense all-caps copy. Financial figures use tabular numerals.
- **Surface geometry:** Controls use a 6px radius, cards 9px, and larger panels 12px. Avoid pill-shaped controls and indiscriminate rounding.
- **Theme behavior:** The selected theme is stored in local storage and applied before the app mounts to reduce theme flash. Both palettes use semantic CSS variables.
- **Application shell:** The header and footer are shared across the three routes. The content container uses a 1440px maximum width and responsive horizontal gutters. Mobile navigation is a compact animated disclosure rather than a stretched desktop nav.

This foundation does not replace the remaining page, table, trending-card, search, and detail-modal redesign work. Existing data flows and Redux/API behavior remain the source of truth.


## Top Coins implementation — December 2026

The first page redesign replaces native select controls with a reusable custom select and updates the market search/autocomplete.

- Currency, row count and sort use one shared custom dropdown treatment.
- Dropdowns support pointer interaction, Escape dismissal, outside click, active option styling, and arrow-key navigation.
- Search retains the existing debounced CoinGecko query and Redux search state. Suggestions are limited to the first eight results and expose loading, error, empty, active and selected states.
- Search suggestions support keyboard navigation and selection.
- The market table retains existing query parameters, currency/sort/page-size state, pagination, watchlist actions and asset-detail selection.
- Market rows, controls and floating suggestion/dropdown layers use the shared semantic border and radius system.
- Responsive table overflow remains contained within the table viewport; the page itself does not force horizontal scrolling.
- Typography remains restrained with tabular financial values and selective medium/semibold emphasis.

The existing Redux and API behavior remains the source of truth. This pass does not add new market endpoints or alter the data model.


## Animated icon interaction correction — December 2026

Animated icons from `@animateicons/react` must receive a ref from `useIconHover`, with the helper's mouse enter/leave handlers attached to the full interactive control rather than relying on the icon component's small intrinsic hover area.

- Navigation icons animate on the full nav item's hover and are explicitly started while their route is active.
- Theme and mobile menu icons animate on full-button hover and replay when their respective state changes.
- Search icon responds to the entire search field hover and focus; clearing search also triggers its animation.
- Bookmark icons respond to the full bookmark button hover and replay when saved state changes.
- Keep Lucide static icons for non-interactive information and decoration. Do not apply animated variants indiscriminately.
- Respect reduced-motion preferences as provided by the icon library/runtime and existing motion system.


## Trending page implementation — December 2026

- Replaced the legacy dark-only gradient cards and native currency select with the shared semantic theme surfaces and reusable custom select.
- Retained the existing CoinGecko trending query and saved-coin Redux action.
- Preserved each trending item’s rank, image, name, ticker, price, 24-hour change, market cap, BTC price and bookmark action.
- Added explicit error, empty and refresh states.
- Cards use a responsive 1/2/3/4-column grid, restrained borders, consistent radius and non-stretching action controls.
- Bookmark animation is attached to the full button and replays when saved state changes.
- Currency selection remains connected to the global Redux currency state. Note: the current `/search/trending` response supplies preformatted USD price and market-cap strings; this page does not perform fiat conversion for trending data. Price display uses the selected currency formatter as the existing UI did, while market-cap text is retained exactly as supplied by CoinGecko to avoid inventing a conversion.


## Shared controls and Trending card refinement — December 2026

- The active navigation tab, search field, custom dropdown trigger, theme control and refresh action now share the same theme-aware control surface, border, radius and focus treatment. Active/focused states use one accent border without an additional outline or glow.
- The Top Coins and Trending pages share one refresh button component. Its AnimateIcons Lucide refresh icon animates on hover and click; the icon wrapper rotates while the data request is in progress. Loading is communicated through both the disabled state and the button label.
- Trending cards use restrained translucent surfaces, a soft theme-aware accent wash and low-intensity backdrop blur. Their identity, rank, price, 24-hour movement and supporting market metrics follow a consistent hierarchy. The card uses one structural surface rather than nested statistic boxes.
- Light and dark mode use the same component recipes and semantic tokens, with different neutral surface and accent values. The selected and focused control states remain visually related across themes.
- Existing CoinGecko query, Redux currency state, bookmark synchronization, and data fields are unchanged.


## Data-control regression fix — December 2026

A verification pass identified two data-query wiring issues and corrected them:

- Market sort option values now match CoinGecko's required lowercase order keys: `market_cap_desc`, `market_cap_asc`, `volume_desc`, and `volume_asc`. These values are sent directly to the existing `/coins/markets` query.
- Top Coins currency and sort values are passed as URL parameters rather than manually concatenated query strings.
- Trending's query now takes the selected Redux currency as its cache key/argument. It first loads the trending asset IDs from `/search/trending`, then requests market quotes for those IDs through `/coins/markets?vs_currency=...`. Price, market cap, volume, and 24-hour movement are rendered from the selected-currency market quote; BTC-denominated price remains sourced from the trending index.
- Trending cards use `currentData` for the active currency query so data from the previously selected currency is not rendered with the new currency label while the replacement request is pending.
- API retry/cache environment values now have safe numeric fallbacks when the Vite variables are unset or invalid.

This correction preserves the existing Redux filter state, CoinGecko integration, sorting options, currency choices, saved-coin behavior, and visual design.


## Saved Coins page implementation — December 2026

- Replaced the legacy dark-only watchlist layout with a theme-aware table for desktop and compact asset cards for mobile.
- Kept saved-coin identity and localStorage/Redux watchlist state as the source of saved membership. Removal still dispatches the existing `toggleSavedCoin` action so bookmarks stay synchronized across Top Coins, Trending and Saved Coins.
- Saved market quotes are refreshed through the existing `getAllCoins` endpoint using saved asset IDs and the currently selected global currency. This prevents price, volume and market-cap values from remaining in the currency that happened to be selected when the asset was originally saved.
- The page preserves saved order while merging in current market quotes. If live quote fetching is pending or fails, asset identity and remove actions remain available; no old-currency numeric snapshot is relabelled as the currently selected currency.
- Added a watchlist count, selected-currency context, shared animated refresh control, accessible remove actions, loading/error notices, and useful empty-state navigation to Top Coins and Trending.
- Desktop table and mobile cards use the same typography, semantic status colors, border tokens, restrained radii and spacing conventions as the other redesigned pages.


### Saved Coins watchlist controls refinement

- Added the shared custom dropdown for display currency and watchlist sorting, aligned with Top Coins and Trending.
- Currency selection dispatches the shared `setCurrency` action, refreshing market quotes using INR, USD, EUR or GBP across the app.
- Added local watchlist sorting for saved order, market cap, current price, 24-hour volume, 24-hour performance, market rank and asset name, with ascending/descending choices where relevant.
- Replaced static header, section and remove icons with AnimateIcons hover interactions. The remove icon also starts its animation when activated.
- Sorting remains local to Saved Coins and does not alter the persisted watchlist order.


### Saved-state bookmark animation

- Added a project-local JavaScript `BookmarkCheckIcon` based on the supplied Motion component, using the installed `motion/react` package without introducing a TypeScript build requirement or new dependencies.
- Top Coins and Trending now render the existing plain animated bookmark when an asset is not saved and switch to the bookmark-with-check component when saved.
- The saved-state transition calls the icon's imperative animation handle. Hover animation is also supported; reduced-motion preferences are respected.
- The Saved Coins page retains its separate remove action; the bookmark-check denotes saved state on the places where assets can be added to the watchlist.


## Document scrolling and themed native scrollbars

- Added Lenis 1.3.30 at the document root for restrained smooth wheel scrolling. It uses an automatic RAF loop, keeps touch scrolling native, enables anchor links and respects reduced-motion preferences.
- Removed the background wrapper's separate `overflow-auto` scroll root so the document remains the single page-level scroll surface.
- No Lenis stop/start, lock/unlock, auto-toggle, overflow-hidden or body scroll-lock behavior is used.
- Search suggestions, custom dropdown option lists, the Top Coins horizontal table, the Saved Coins horizontal table and asset-detail modal content are marked `data-lenis-prevent`; their own scrolling remains native.
- Added theme-aware thin scrollbar styling using the existing dark/light tokens. Scrollbar thumbs use a subtle neutral surface and transition to the brand accent on hover.
- No overscroll containment is applied, so normal browser scroll chaining is preserved.


## Asset Detail Modal implementation — December 2026

- Rebuilt the detail modal using the existing CoinGecko detail and market-chart endpoints. The selected asset, global currency, price, market cap, 24-hour volume, circulating supply, maximum supply and existing 24-hour/7-day/30-day/1-year performance values remain connected to the same API fields.
- Preserved all six chart ranges (24H, 7D, 14D, 30D, 90D, 1Y) and all three chart metrics (price, market cap, volume). Historical chart series use the corresponding existing response arrays.
- Added a responsive asset identity header, current-price summary, market statistics, performance grid and theme-aware area chart with formatted axes and a custom tooltip.
- Added loading skeletons, detail/chart error handling, chart-empty messaging and explicit retry actions.
- Added Escape/backdrop dismissal, an accessible dialog name/description, close-button focus, a simple keyboard focus loop, and focus restoration when the modal closes.
- The modal's own content area keeps native scroll behavior with `data-lenis-prevent` and the shared themed scrollbar. No document scroll lock, Lenis stop/start, or body overflow mutation is introduced.
- Dark/light theme styles use existing semantic surface, border, text, accent and performance tokens. The modal uses the shared restrained radius scale and responsive layout rules.


## Shared feedback and utility states — December 2026

- Replaced the legacy notification tile with a compact, theme-aware watchlist toast. Adding uses the positive green token; removing uses the negative red token. Borders, icons, titles and timed progress indicators follow the same semantic colors in both dark and light themes, with accessible live announcements and restrained entry/exit motion.
- Replaced the neon full-viewport loader with a compact inline loading status and a centered page-loading variant. Both variants use two nested rings rotating in opposite directions, tinted with theme-aware accent and positive tokens. Top Coins uses the inline status while fetching; Trending uses the centered state before its first data result, avoiding a full-screen loader during background updates.
- Search autocomplete now presents consistent loading, unavailable and no-results states using shared theme tokens, concise labels and accessible status announcements.
- Top Coins toast dismissal timers clean up when the selected feedback changes or the component unmounts. Trending and Saved Coins retain their existing cleanup behavior.
- Shared feedback styling respects dark/light themes, reduced motion, safe-area insets and the existing control/card radius system. No API or Redux data behavior was changed.
