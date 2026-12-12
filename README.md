<div align="center">
  <img src="public/favicon.svg" width="76" height="76" alt="CryptoTracker brand mark" />
  <h1>CryptoTracker</h1>
  <p><strong>A clearer way to explore cryptocurrency markets.</strong></p>
  <p>
    A responsive market dashboard for discovering assets, following trends, managing a personal watchlist, and exploring historical market data.
  </p>
  <p>
    <a href="https://crypto-currency-trackers.vercel.app"><strong>Open live application ↗</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/VishalChoudhary01/Crypto-Tracker">Source code</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=20232A" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript&logoColor=20232A" alt="JavaScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white" alt="Redux Toolkit" />
    <img src="https://img.shields.io/badge/Motion-12-111111?logo=framer&logoColor=white" alt="Motion" />
  </p>
</div>

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Brand identity](#brand-identity)
- [Motion and interaction](#motion-and-interaction)
- [Application architecture](#application-architecture)
- [Data flow](#data-flow)
- [CoinGecko API](#coingecko-api)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Themes and responsive experience](#themes-and-responsive-experience)
- [Project structure](#project-structure)
- [Current scope and future work](#current-scope-and-future-work)
- [Deployment](#deployment)
- [Attribution and disclaimer](#attribution-and-disclaimer)

## Overview

CryptoTracker brings essential cryptocurrency market workflows into one interface. It combines a market overview, trending-asset discovery, a locally persisted watchlist, and an interactive asset detail experience.

The application uses the [CoinGecko API](https://www.coingecko.com/en/api) for market information. INR is the initial display currency, with USD, EUR, and GBP also supported. Users can switch between light and dark themes, inspect historical data, and save assets for quick reference.

**Product goals**

- Keep market information readable and easy to compare.
- Make asset discovery quick through search and trending data.
- Keep saved assets available between browser sessions.
- Use motion to clarify interactions rather than compete with financial data.
- Preserve a consistent experience across desktop, tablet, and mobile layouts.

## Features

### Market overview

- Live cryptocurrency market data from CoinGecko.
- Market table with asset rank, price, 24-hour trading volume, market capitalization, and 24-hour performance.
- Pagination options for 10, 20, 50, or 100 assets.
- Sorting by market capitalization and trading volume.
- Currency selection for INR, USD, EUR, and GBP.
- Manual market-data refresh.
- Loading, empty, and error feedback.

### Search and discovery

- Debounced cryptocurrency search.
- Search suggestions with keyboard navigation.
- Quick access to individual asset details.
- Trending asset discovery using CoinGecko's trending index.
- Trending cards enriched with market quotes, rank, 24-hour change, market capitalization, and BTC price.

### Personal watchlist

- Save and remove assets from the market and trending views.
- Persist saved assets in browser \`localStorage\`.
- Refresh saved-asset quotes using the selected display currency.
- Sort saved assets by saved order, price, market capitalization, trading volume, 24-hour change, market rank, or name.
- Responsive desktop table and mobile card layouts.
- Retain saved asset snapshots when current quote data cannot be refreshed.

> Watchlists are browser-local. They are not synchronized between browsers or devices.

### Asset details and historical charts

- Expanded cryptocurrency information in a detail modal.
- Historical area charts for price, market capitalization, and trading volume.
- Selectable chart ranges: 24 hours, 7 days, 14 days, 30 days, 90 days, and 1 year.
- Market information and supply-related details provided by the asset response.
- Responsive chart layout and loading feedback.

### Interface and accessibility

- Theme-aware light and dark interfaces.
- Custom dropdowns and search suggestions.
- Contextual toast notifications.
- Branded page loader and compact inline loading indicators.
- Responsive layouts across desktop, tablet, and mobile.
- Smooth page scrolling with Lenis.
- Keyboard support for interactive search and select controls.
- Reduced-motion handling for supported animations.

## Technology stack

| Technology | Role in the application |
| --- | --- |
| [React 19](https://react.dev/) | Component-based user interface |
| [Vite 6](https://vite.dev/) | Development server and production bundler |
| JavaScript | Application language |
| [Tailwind CSS 4](https://tailwindcss.com/) | Utility styling and responsive layouts |
| [Redux Toolkit](https://redux-toolkit.js.org/) | Shared application state |
| RTK Query | CoinGecko requests, caching, loading state, and retry handling |
| [React Router 7](https://reactrouter.com/) | Client-side page routing |
| [Motion](https://motion.dev/) | UI transitions and interaction animation |
| [Recharts](https://recharts.org/) | Historical market charts |
| [Lenis](https://github.com/darkroomengineering/lenis) | Smooth scrolling |
| [Lucide React](https://lucide.dev/) | Interface iconography |
| [Animateicons](https://animateicons.in/) | Animated icon interactions |

The API layer uses RTK Query's \`fetchBaseQuery\`; Axios is installed in the dependency set but is not the request layer used by the current CoinGecko service.

## Brand identity

CryptoTracker uses a custom C-shaped market mark with a signal line running through it. The mark and wordmark are composed in React rather than loaded from a separate full-logo image.

**Brand components**

- \`src/components/BrandMark.jsx\` — SVG mark and its animated signal path and dot.
- \`src/components/Logo.jsx\` — reusable mark and CryptoTracker wordmark, with size and responsive variants.
- \`public/favicon.svg\` — browser favicon using the same visual identity.

### Color foundations

| Token | Dark theme | Light theme |
| --- | --- | --- |
| Canvas | \`#171719\` | \`#F6F7F8\` |
| Primary surface | \`#232225\` | \`#FFFFFF\` |
| Primary text | \`#F2F2F2\` | \`#232225\` |
| Accent | Celadon \`#58D4C5\` | Teal \`#0B756D\` |

The dark interface uses Sumi charcoal with Celadon accents. The light interface uses a soft neutral canvas and a deeper teal accent. Shared CSS variables keep controls, data surfaces, borders, and status colors consistent across themes.

## Motion and interaction

Motion is designed to provide feedback, establish hierarchy, and make interface changes easier to follow.

| Area | Motion treatment | Purpose |
| --- | --- | --- |
| Brand mark | Signal path and signal dot animate; the mark gently scales while loading | Give the brand a recognizable motion signature |
| Page loader | Two circular rings rotate in opposite directions around the centered brand mark | Show initial market-data loading |
| Loader backdrop | Theme-aware translucent overlay with an 18px backdrop blur | Keep the waiting state visible while softly defocusing the page beneath it |
| Navigation | Animated active-state marker and icon hover feedback | Make route changes and controls feel responsive |
| Market table | Row entrance transitions and a directional hover sweep | Guide attention without persistent visual noise |
| Search and selects | Animated suggestion and menu transitions | Clarify open, close, and selection states |
| Trending cards | Subtle entrance and layout transitions | Keep asset discovery fluid |
| Toasts and detail modal | Presence and transition animations | Make feedback and detail inspection feel connected |

### Dual-ring loader

The page loader uses two counter-rotating rings with different speeds: the outer ring completes a rotation in 2.4 seconds and the inner ring in 1.65 seconds. The centered CryptoTracker mark has its own signal animation and a subtle scale pulse.

The loader is sized for each viewport rather than using a large fixed canvas: approximately 104–116px on desktop, 96px on mobile, and 88px on very narrow screens. The frosted backdrop adapts to the active theme.

### Reduced motion

Components using Motion read the user's reduced-motion preference where applicable. The global stylesheet also includes a \`prefers-reduced-motion\` fallback to shorten or disable CSS animations and transitions.

## Application architecture

The application is organized around page components, reusable interface components, Redux slices, and a shared RTK Query service.

| Layer | Responsibility |
| --- | --- |
| Pages | Market overview, trending assets, saved assets, and the cryptocurrency detail modal |
| Components | Navigation, market table, search, custom selects, loader, logo, toast, and shared interactions |
| Redux store | Combines API cache, market filters, and saved-asset state |
| Feature slices | Manage filter state and browser-persisted saved assets |
| API service | Defines CoinGecko queries and response handling |
| Styling | Global design tokens, theme variables, responsive styles, and motion support |

### Main routes

| Route | Page |
| --- | --- |
| \`/\` | Cryptocurrency market overview |
| \`/trending\` | Trending asset discovery |
| \`/savedcoins\` | Personal watchlist |

### State management

The Redux store combines three areas:

- \`api\` — RTK Query cache and request state.
- \`filters\` — selected currency, sort order, pagination, search query, active section, and selected asset.
- \`savedCoins\` — saved asset snapshots loaded from and written to browser \`localStorage\`.

## Data flow

The UI calls RTK Query hooks. RTK Query manages request status and cached responses, while Redux slices hold shared filters and the saved-asset collection.

\`\`\`mermaid
flowchart TD
    UI[React pages and components]
    Store[Redux Toolkit store]
    Filters[Filter slice]
    Saved[Saved coins slice]
    API[RTK Query service]
    CG[CoinGecko API]
    LS[(Browser localStorage)]

    UI --> Store
    Store --> Filters
    Store --> Saved
    Saved <--> LS
    UI --> API
    API --> CG
    CG --> API
    API --> UI
\`\`\`

Trending data follows a two-step flow: the service requests the CoinGecko trending index, extracts asset IDs, then requests market quotes for those IDs in the selected currency.

## CoinGecko API

The service is defined in \`src/services/api.js\`.

| CoinGecko endpoint | Application use |
| --- | --- |
| \`/coins/markets\` | Market table and refreshed watchlist quotes |
| \`/search/trending\` | Trending asset IDs and discovery metadata |
| \`/search\` | Cryptocurrency search suggestions |
| \`/coins/{id}\` | Expanded asset information |
| \`/coins/{id}/market_chart\` | Historical price, market-cap, and volume series |

### Request behavior

- RTK Query caches endpoint responses.
- Unused response data is retained for the configured cache duration.
- The default retry count in the service is 2 when no valid override is supplied.
- HTTP 429 handling checks the response's \`Retry-After\` header and uses a 5-second fallback delay when one is not provided.
- The chart request has its own retry setting.
- Query hooks expose loading, fetching, error, and refetch states to the UI.

Market data is subject to CoinGecko availability and rate limits. A request error does not imply that the underlying asset or saved item has been removed.

## Getting started

### Prerequisites

- Node.js 18 or later.
- npm.
- Access to a CoinGecko API base URL.

### 1. Clone the repository

\`\`\`bash
git clone https://github.com/VishalChoudhary01/Crypto-Tracker.git
cd Crypto-Tracker
\`\`\`

### 2. Install dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Configure environment variables

Create a local \`.env\` file in the project root:

\`\`\`env
VITE_COINGECKO_API_URL=https://api.coingecko.com/api/v3
VITE_API_MAX_RETRIES=2
VITE_API_CACHE_TIME=600
\`\`\`

| Variable | Description | Example |
| --- | --- | --- |
| \`VITE_COINGECKO_API_URL\` | Base URL used by RTK Query for CoinGecko requests | \`https://api.coingecko.com/api/v3\` |
| \`VITE_API_MAX_RETRIES\` | Maximum retry count used by the shared base query when valid | \`2\` |
| \`VITE_API_CACHE_TIME\` | RTK Query unused-data retention duration, in seconds | \`600\` |

The service defaults to 2 retries and 60 seconds of unused-data retention when the corresponding values are absent or invalid. The values above match the current project configuration.

Keep private credentials out of source control. Vite exposes variables prefixed with \`VITE_\` to client-side code, so do not place server-only secrets in them.

### 4. Start the development server

\`\`\`bash
npm run dev
\`\`\`

Vite prints the local development URL in the terminal, usually \`http://localhost:5173\`.

## Available scripts

| Command | Description |
| --- | --- |
| \`npm run dev\` | Start the Vite development server |
| \`npm run build\` | Create a production build in \`dist/\` |
| \`npm run preview\` | Preview the production build locally |
| \`npm run lint\` | Run ESLint across the project |

There is no separate automated test script currently defined in \`package.json\`.

## Themes and responsive experience

### Theme system

The application supports dark and light themes using CSS custom properties in \`src/index.css\`. The selected theme is stored under \`crypto-tracker-theme\` in browser \`localStorage\` and applied to the document root through \`data-theme\`.

The market interface, navigation, controls, loader, and supporting surfaces read from the same theme tokens.

### Responsive behavior

- **Desktop:** Detailed market and watchlist tables, multi-column trending cards, and expanded chart layouts.
- **Tablet:** Controls, spacing, cards, and chart layouts adapt to the available width.
- **Mobile:** Compact navigation, mobile-friendly trending cards, dedicated watchlist cards, and horizontally scrollable data tables where required.

Lenis is configured for smooth wheel scrolling, anchor links, and reduced-motion awareness. Touch scrolling is not synchronized to the Lenis wheel behavior.

## Project structure

The following is the current source layout, focusing on the files that make up the application:

\`\`\`text
Crypto-Tracker/
├── public/
│   ├── favicon.svg
│   └── vite.svg
├── src/
│   ├── app/
│   │   └── store.js
│   ├── assets/
│   │   └── react.svg
│   ├── components/
│   │   ├── icons/
│   │   │   └── BookmarkCheckIcon.jsx
│   │   ├── BrandMark.jsx
│   │   ├── CoinTable.jsx
│   │   ├── CustomSelect.jsx
│   │   ├── Footer.jsx
│   │   ├── Loader.jsx
│   │   ├── Logo.jsx
│   │   ├── Navbar.jsx
│   │   ├── RefreshButton.jsx
│   │   ├── Searchbar.jsx
│   │   ├── SmoothScroll.jsx
│   │   ├── TableMotion.jsx
│   │   └── Toast.jsx
│   ├── features/
│   │   ├── filterSlice.js
│   │   └── savedCoinsSlice.js
│   ├── pages/
│   │   ├── Background.jsx
│   │   ├── DetailsCryptoModal.jsx
│   │   ├── Error.jsx
│   │   ├── SavedCoin.jsx
│   │   └── Trending.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── vercel.json
└── vite.config.js
\`\`\`

### Important files

| File | Responsibility |
| --- | --- |
| \`src/main.jsx\` | React entry point and root background wrapper |
| \`src/App.jsx\` | Redux provider, routes, shared layout, page backdrops, and modal |
| \`src/app/store.js\` | Redux store and RTK Query middleware |
| \`src/services/api.js\` | CoinGecko endpoint definitions and request behavior |
| \`src/features/filterSlice.js\` | Market filters, currency, pagination, and selected coin |
| \`src/features/savedCoinsSlice.js\` | Saved-asset state and localStorage persistence |
| \`src/components/CoinTable.jsx\` | Main market table and discovery controls |
| \`src/components/Searchbar.jsx\` | Debounced, keyboard-accessible asset search |
| \`src/pages/Trending.jsx\` | Trending asset discovery |
| \`src/pages/SavedCoin.jsx\` | Saved assets, quote refresh, and watchlist sorting |
| \`src/pages/DetailsCryptoModal.jsx\` | Asset information and historical charts |
| \`src/components/Logo.jsx\` | Reusable logo and wordmark |
| \`src/components/BrandMark.jsx\` | SVG brand mark and signal animation |
| \`src/components/Loader.jsx\` | Page and inline loading indicators |
| \`src/components/Navbar.jsx\` | Responsive navigation and theme toggle |
| \`src/components/SmoothScroll.jsx\` | Lenis initialization and cleanup |
| \`src/index.css\` | Design tokens, theme rules, layout styles, and responsive behavior |

## Current scope and future work

The current application is a client-side market exploration tool. It does not currently include user accounts, server-backed watchlist synchronization, price alerts, or portfolio transaction tracking.

Potential next steps include:

- Account-based watchlist synchronization across devices.
- Configurable price alerts.
- Additional market indicators and comparison tools.
- Expanded historical analytics.
- Automated component and interaction tests.
- More resilient API usage and rate-limit handling.

## Deployment

The project is deployed on [Vercel](https://vercel.com/).

- **Live application:** [crypto-currency-trackers.vercel.app](https://crypto-currency-trackers.vercel.app)
- **Repository:** [VishalChoudhary01/Crypto-Tracker](https://github.com/VishalChoudhary01/Crypto-Tracker)
- **Build command:** \`npm run build\`
- **Output directory:** \`dist/\` (Vite default)

The Vercel rewrite configuration forwards the \`/trending\` and \`/savedcoins\` routes to the SPA entry point so client-side routing can resolve them.

## Attribution and disclaimer

Market information is powered by [CoinGecko](https://www.coingecko.com/). Please review the [CoinGecko API documentation](https://docs.coingecko.com/) for API behavior, availability, and usage limits.

CryptoTracker is an informational market exploration interface. Market prices and metrics can change, may be delayed or unavailable, and should not be treated as financial advice or a recommendation to buy or sell any asset.
