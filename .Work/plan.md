
# InternHunt — Build Plan

A 6-page "Cyber Brutalism" web app for internship automation, with strict visual constraints (1px borders, square corners, no shadows/gradients, mono for all numeric/system text, purple #6B4DFF accent, blinking-cursor wordmarks).

## Stack note (one adaptation from your brief)

Your spec says "React + Vite + Tailwind". This project is already scaffolded on **TanStack Start (Vite under the hood) + React 19 + Tailwind v4**. I'll keep everything you described and just map it to the existing stack — same tooling, same DX, no behavior change. Concretely:

- Routing → TanStack Router file-based routes in `src/routes/` instead of `react-router-dom`. URLs (`/`, `/onboard`, `/dashboard/hunt`, `/dashboard/jobs`, `/dashboard/tailor`, `/dashboard/tracker`) are identical.
- Tailwind v4 is CSS-first → no `tailwind.config.js`. Colors/fonts are declared in `src/styles.css` via `@theme` + CSS variables, exactly as you specified. `dark` class on `<html>` still toggles the palette via `@custom-variant dark`.
- Fonts loaded via `<link>` tags in `__root.tsx` head (Tailwind v4 + Lightning CSS doesn't allow `@import` of remote font URLs).

Everything else — design tokens, hex values, component structure, content, drag-and-drop lib — is built exactly as written.

## Design tokens (src/styles.css)

- Replace existing tokens with your full palette as CSS vars on `:root` and `.dark` (warm off-white light mode, deep navy-black dark mode).
- `--bg-terminal: #0A0E1A` defined identically in both — used only by Band Log.
- `@theme inline` maps tokens to Tailwind utilities: `bg-primary`, `bg-card`, `text-primary`, `text-secondary`, `text-muted`, `border-default`, `border-strong`, `accent`, `green`, `amber`, `red`, `blue`, `signal`, `bg-terminal`.
- Font families: `font-display` (Space Grotesk 700), `font-sans` (Inter 400/500), `font-mono` (JetBrains Mono 400).
- Global body: subtle 40px grid via `background-image: linear-gradient(...)` at the spec'd alpha values, light/dark variants.
- Keyframes: `blink` (opacity 1→0 step, 1s), `pulse-dot` (1.2–1.5s ease-in-out), `slide-up-fade` (200ms ease-out). No scale on hovers — only color/border inversion (`transition-colors 150ms`).

## Shared primitives (`src/components/ui-brut/`)

- `CrossPanel` — bordered container that renders decorative `+` glyphs at all 4 corners via absolutely-positioned spans.
- `SectionMarker` — `/0X LABEL` in accent mono.
- `StatusBadge` — `[STATE]` 11px mono, transparent bg, 1px border colored per state (RUNNING=accent, DONE=green, IDLE=muted, ERROR=red, PROCESSING=amber, READY=green, QUEUED=muted, GENERATED=green).
- `BlinkUnderscore` — wraps text adding a blinking `_`.
- `LiveDot` — pulsing dot, color via prop.
- `SquareInput`, `SquareButton` (variants: filled / outline), `Chip` (selectable rectangular tag, 3px max radius), `SquareCheckbox`.
- `ThemeToggle` — toggles `dark` class on `<html>`, persists to `localStorage` under `internhunt:theme`. Initial read in a tiny inline script in `__root.tsx` head to avoid FOUC.
- `LiveClock` — `SYS.TIME HH:MM:SS`, updates each second via `setInterval`.
- `TopNav` (dashboard variant) and `LandingNav` (landing variant).

## Routes

```
src/routes/
  __root.tsx                 # fonts <link>, theme bootstrap script, <Outlet/>
  index.tsx                  # Landing
  onboard.tsx                # 3-step onboarding (local component state)
  dashboard.tsx              # layout: TopNav + <Outlet/>
  dashboard.hunt.tsx         # Hunt Dashboard (split panel + Band Log)
  dashboard.jobs.tsx         # Dense job row list + drawer + sticky select bar
  dashboard.tailor.tsx       # Accordion of selected jobs
  dashboard.tracker.tsx      # 5-column Kanban with @hello-pangea/dnd
```

Cross-page state (selected skills, selected jobs for tailor, tracker board) lives in a tiny Zustand store with `localStorage` persistence so navigating between Jobs → Tailor → Tracker behaves like the spec describes. No backend in this build.

## Page-by-page implementation

**Landing (`/`)** — hero 88vh two-col 56/44, huge `INTERN` / `HUNT_` display headline with blinking underscore, tagline, paragraph, dual CTAs, "POWERED BY" mono line; right side `AGENT_STATUS` CrossPanel with 4 standby rows + blinking footer. /01 four-agent grid (shared borders, agent number watermark, ◈ ◉ ◧ ▦ glyphs, I/O spec line). /02 inverted black strip with 3 stats. /03 4-step process row connected by a horizontal line + arrows. Footer + thin inverted access-granted strip.

**Onboard (`/onboard`)** — centered 600px column. Square-node 3-step progress (IDENTITY/PROFILE/RESUME). Step state in local `useState`. Step 1 fields. Step 2 skill chips (multi), role chips (single), location `<select>` styled square, stipend range slider with custom square thumb showing `₹15,000`. Step 3 dashed drop zone (drag/drop + `<input type=file>` fallback), success state shows `✓ RESUME_LOADED filename.pdf`. Final CTA `DEPLOY AGENTS ↗` → `/dashboard/hunt`.

**Hunt (`/dashboard/hunt`)** — 60/40 split below nav. Header row with title + session id + last-run. Left: collapsible `▶ CONFIGURE HUNT` form, then vertical `AGENT_PIPELINE` of 4 stacked CrossPanels connected by a vertical line that fills accent as steps complete. `INITIATE HUNT` triggers a simulated pipeline: a `setTimeout` chain advances Scout→Analyzer→Tailor→Tracker statuses (IDLE → RUNNING → DONE), appends log lines to the Band Log, and updates progress bars + green output summary lines. Right: `BAND_LOG` panel with hardcoded `bg-terminal` (#0A0E1A) in both themes, 2px accent left border, pulsing LIVE indicator, scrolling mono lines with the exact format and color rules you specified, new lines animate via `slide-up-fade`, auto-scroll to bottom, footer `> AWAITING_NEXT_EVENT_`. Seeded with the example log lines on first load.

**Jobs (`/dashboard/jobs`)** — header, sort tabs (`[SCORE ▼]` active), results line, filter chips. Dense list of 12–15 seeded rows for the requested Indian companies (Razorpay, Groww, Zepto, Swiggy, CRED, PhonePe, Meesho, BrowserStack, Postman, Freshworks, Zoho, Chargebee + a couple more), 56px tall, 1px bottom border, columns: checkbox / company / role / up to 3 skill chips / location chip / mono stipend / color-coded `[score]` badge (green ≥70, amber 40–69, red <40) / `↗`. Selected rows: tinted bg + 2px accent left border. Clicking `↗` opens a 400px right drawer (fixed, not modal — slides in, has its own close `×`) with full details, 3 match-reason bullets, source URL, `ADD TO TAILOR ↗` footer button (adds to Zustand tailor queue). Sticky bottom bar appears when selection ≥1 with `TAILOR SELECTED ↗` → navigates to `/dashboard/tailor`.

**Tailor (`/dashboard/tailor`)** — status header line, breadcrumb. Accordion built from scratch (button toggles `aria-expanded`, content with grid-rows transition). Collapsed row shows index, company, role, status badge, chevron. Expanded: two-column grid with `RESUME_SUMMARY /` editable textarea (160px) + char counter, and `COVER_LETTER /` (240px) + counter; footer line with `GENERATED BY FEATHERLESS_AI` (or fallback) + `DOWNLOAD_PDF ↗` outline. Processing state shows shimmer skeleton bars + pulsing `> TAILOR_AGENT PROCESSING...` overlay. Empty state when no queued jobs.

**Tracker (`/dashboard/tracker`)** — the polished hero screen. Top digest bar with 3px accent left border, 5 stat pairs in mono + last-updated. 5-column Kanban with shared 1px vertical borders, no gaps. Each column header: 2px top border (gray/purple/blue/green/red), title + `[count]`. Cards: company in uppercase mono with trailing underscore, role in Inter, divided bottom row with `APPLIED [date]` and `FOLLOW-UP [date]` mono; overdue follow-ups turn the row amber with `[!]`. OFFER cards: 2px green left border. REJECTED: 60% opacity. Drag-and-drop via `@hello-pangea/dnd` — dragging applies dashed accent outline to the card, drop-target column gets a purple tint. Seed: 11 applications distributed exactly to match the digest (07/02/00/01 + 1 saved). Empty columns show `> NO APPLICATIONS` centered. Fixed bottom-right `+ ADD APPLICATION` opens a bordered modal panel (no backdrop overlay) with company/role/status inputs + SAVE/CANCEL. Board state persisted to `localStorage`.

## Dependencies to add

- `@hello-pangea/dnd` (Kanban drag-and-drop)
- `zustand` (lightweight cross-page state + persistence)

No icon library — all glyphs are typed Unicode characters (◆ ◈ ◉ ◧ ▦ ● ✓ ↗ → ← ▾ ▸ `[!]`).

## Hard-constraint guardrails (built-in to component library)

`SquareButton`, `SquareInput`, `Chip`, all panels use `rounded-none` (chips opt into `rounded-[3px]`). No `shadow-*`, no gradient utilities, no Tailwind default palette classes — only the semantic tokens declared in `@theme`. All numeric/system strings rendered inside `<span className="font-mono">`. Lint-time: I'll scan the final tree for any stray `rounded-`/`shadow-`/`bg-blue-`/`bg-purple-` literals before finishing.

## Out of scope (will not build unless you ask)

- Real backend / Lovable Cloud, real auth, real LLM calls. All agent activity is a deterministic simulated timeline.
- PDF download (`DOWNLOAD_PDF` button is visual only — clicking it shows a `[NOT WIRED]` toast-style mono line; happy to wire `jspdf` in a follow-up).
- Mobile-perfected layouts (desktop-first per your brief; pages stay usable down to ~900px, no separate mobile design).

## Order of execution

1. Tokens + fonts + theme toggle + global styles
2. Shared primitives (CrossPanel, badges, buttons, chips, nav, clock)
3. Zustand store + seed data (jobs, tracker board)
4. Landing → Onboard → Hunt → Jobs → Tailor → Tracker (in that order)
5. Final visual QA pass against the hard-constraints list
