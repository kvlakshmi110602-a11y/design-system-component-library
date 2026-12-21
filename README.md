# Design System Component Library

An accessible, full-stack sample project by **Venkata Lakshmi Kothapalli** (Full Stack Developer) — a Storybook-style component library for insurance/finance portals: a browsable catalog of reusable components with props, stories and accessibility notes, design tokens with real WCAG contrast checks, a prop playground that validates props and generates JSX, and a library audit. **Fictional sample data only**: no real products, customers, or proprietary design assets.

![Architecture diagram](docs/architecture.svg)

## Features
- **14 catalogued components** across Actions, Forms, Feedback, Navigation, Data Display and Layout — Button, TextInput, Select, Checkbox, Switch, StatusBadge, Alert, Card, Tabs, Accordion, Pagination, ProgressBar, Modal and a Deprecated LegacyDatePicker — each with version, status (10 Stable / 3 Beta / 1 Deprecated, 71.4% Stable), variants, states, **38 Storybook-style stories**, a full prop table, accessibility notes, do/don't guidance, dependencies and related components
- **Design tokens**: 10 color tokens, a 7-step spacing scale (4–48px), 4 radius tokens and a 6-step type scale, with **10 promised text/background pairs all passing WCAG AA** for normal text (weakest: muted on paper at 5.5:1; primary button label 5.88:1) — computed with the real relative-luminance formula, not eyeballed
- **Prop playground**: pick a component, set props, and get a validated JSX snippet — defaults are omitted (`<Button>Pay premium</Button>`), booleans use shorthand, children props render as children, quotes are escaped. Invalid props return per-field errors instead of broken code
- **Validation that encodes design-system judgment**: required/enum/type/unknown-prop checks plus component rules (progress value within max, page within totalPages, active tab must exist, select value must be an option), and warnings for Beta APIs, the deprecated date picker (with its replacement named), and awkward combinations like `loading + disabled`
- **Library audit**: counts by category/status, most-used component (Button, 48 sample screens), Beta list, deprecated-but-still-used components (LegacyDatePicker on 3 screens → migrate to TextInput), missing accessibility notes (none), and contrast-pair pass rate
- **Real reusable components** in `src/components/ui.tsx` (Button, TextInput, StatusBadge, Alert, Switch, ProgressBar, Pagination) built the way the catalog describes: real buttons/inputs, visible labels, `aria-describedby` hint/error wiring, status as text never color-only, `role=switch`/`progressbar` with text equivalents
- Accessible catalog UI: labelled filters, status as text tags, live-region summary, focus moved to the detail heading

## Tech stack
React.js, TypeScript, JavaScript (ES6+), HTML5, CSS3, Storybook (story structure), Node.js (built-in `http` REST API), REST APIs, WCAG accessibility. Tests use Node's built-in test runner; the same logic is structured for Jest / React Testing Library in a larger app.

## Architecture / flowchart
```mermaid
flowchart LR
  A[Catalog UI<br/>React + TypeScript] -->|GET /api/components| B[REST API<br/>Node.js, validated]
  B --> C[Component registry<br/>14 components · 38 stories]
  C --> D[Library audit<br/>71.4% Stable]
  D --> E[Prop playground<br/>validate → snippet]
  E --> F[Design tokens<br/>contrast 10/10 AA]
  F --> G[Reusable UI<br/>Button · Input · Badge]
  G --> H[Accessible by default<br/>WCAG notes per component]
```

## Run it (zero install)
```bash
node server/server.js
# open http://localhost:3013
```
The Node server serves a demo page (`public/index.html`) plus the API, so it runs with no dependencies. The React/TypeScript source lives in `src/` (`App.tsx`, `components/DesignSystemCatalog.tsx`, `components/ui.tsx`, `types.ts`).

Try it: filter to Deprecated and open LegacyDatePicker to see the migration guidance; in the playground choose ProgressBar with value 120 and watch validation refuse it, then 40 for a clean snippet; generate a danger Button and notice defaults disappear from the JSX; check the token table — every promised pair passes AA, while the border token (non-text) correctly would not.

## API
- `GET /api/meta` — categories, statuses, sorts, audit summary
- `GET /api/components?category=Forms&status=Stable&q=claim&sort=usage` — filtered catalog → `200 { total, results }` or `422 { ok: false, errors }`
- `GET /api/components/:id` — one component with related components, dependency details and replacement name (`404` for unknown ids)
- `GET /api/tokens` — color/spacing/radius/typography tokens plus the contrast report for all promised pairs
- `GET /api/contrast?fg=color.surface&bg=color.brand` — contrast check by token name or `#rrggbb` hex → ratio with AA/AAA verdicts (`422` for junk input)
- `POST /api/playground/validate` `{ "componentId": "button", "props": { "label": "Pay" } }` — prop validation with errors and warnings
- `POST /api/playground/snippet` — same body → validated JSX snippet (`422` instead of broken code when props are invalid)
- `GET /api/audit` — library health: status/category counts, stable %, usage, Beta/deprecated lists, story and contrast totals
- `GET /api/health` — `{ status: "ok", sampleDataOnly: true }`

## Tests
```bash
npm test   # node --test tests/designSystem.test.js
```
14 tests cover the catalog/audit numbers, documentation completeness, deprecated-replacement guidance, filtering/search/sorting, per-field filter errors, related/dependency links, all contrast pairs passing AA, the contrast checker (token names, hex, junk, non-text token), prop validation, component-specific rules, Beta/deprecated/combination warnings, snippet generation (defaults omitted, children, escaping) and refusal to emit invalid code, and token scales. All 14 pass.

## What this demonstrates
One shared core (`lib/designSystem.js`) used by the API and tests, so the catalog, playground, tokens and audit can never disagree; a component registry that treats documentation (props, stories, accessibility notes, do/don't) as data; design tokens verified with the actual WCAG contrast formula; prop validation that encodes the judgments a design system exists to make — including telling you when a component is Beta or deprecated and what to use instead; and snippet generation that produces the clean JSX a developer would actually paste.
