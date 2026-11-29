# Plan: The Unfinished Pattern (haX.baby 404 Hackathon — Transmission 002)

> **World:** Haunted ("The Last Transmission")  
> **Concept:** A haunted crochet pattern book with a missing stitch, told in the dry, instructional voice of crochet patterns.  
> **Stack:** Next.js (App Router) + TypeScript + CSS Modules, deployed on Vercel.  
> **Sprint Window:** 29 Nov 2026 17:17 IST → 30 Nov 2026 17:17 IST (Submission window: 30 Nov 2026 05:17–17:17 IST).

---

## 1. Goal & Win Condition (Rubric Mapping)

**Win Condition:** Win on originality and completeness by pairing unmistakable literary/visual weirdness (dry crochet horror that mutates per URL and across visits) with rock-solid HTTP/accessibility engineering (genuine 404s, zero-JS SSR fallback, instant escape home, offline 404 SW, full keyboard/screen-reader support). Because ties break on **Weirdness**, then **Helpfulness**, both must score near ceiling.

| Rubric Category                 |  Weight |       Target | How We Win This Category                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------- | ------: | -----------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Weirdness & Originality**     |      30 |  **28 / 30** | Deterministic URL-to-pattern engine (`mulberry32`) makes `/ghost` and `/deep/lost/page` visibly distinct creatures, palettes, and row texts. Visit 1 builds the doll; Visit 2 quotes your prior broken URL; Visit 3 weaves _you_ into the pattern and unlocks a hidden row. Out-of-page tab title/favicon mutation + `X-Last-Row` HTTP header + secret key sequence.                          |
| **Helpfulness While Lost**      |      20 |  **19 / 20** | Fixed, always-visible **"Bind off → Home"** button (`/` link, works with zero history). Plain-language copy (_"This page was never crocheted. The pattern skipped it."_). Spider weaves each URL segment into clickable parent-route threads (`/deep/lost`, `/deep`, `/`). Fuzzy slug matcher (`fastest-levenshtein`) suggests nearest real route. Genuine HTTP `404` on every missing depth. |
| **Craft & Code Quality**        |      20 |  **19 / 20** | Clean Next.js App Router + strict TypeScript, public GitHub repo with reproducible README, zero console errors, zero 404ing assets (all 3D `.webp` layers local in `public/assets/` + inline SVG overlays), responsive `375px` mobile and `1440px` desktop, verified by Playwright + `axe-core` + Lighthouse CI.                                                                              |
| **Delight & Interaction**       |      15 |  **14 / 15** | Live row-by-row SVG doll assembly as you read or press `Enter`; interactive stitched door at the end where pulling the red yarn thread unravels the doll's head into a yarn pile (zero gore) and cutting with scissors opens the door home; blinking triangle eye tracking cursor/focus; crow narrator.                                                                                       |
| **Accessibility & Performance** |      15 |  **15 / 15** | Full Tab/Enter/Space/Arrow navigation, `aria-live="polite"` narration & row reveals, `@media (prefers-reduced-motion: reduce)` stops all motion/eye tracking, WCAG AA/AAA contrast, audio muted by default with visible toggle, no external CDN fonts/media, fast first paint on throttled 3G.                                                                                                |
| **Total**                       | **100** | **95 / 100** | —                                                                                                                                                                                                                                                                                                                                                                                             |

---

## 2. Bench-Test Checklist (Release Gates)

Every item below must pass against the deployed Vercel preview/production URL before submission:

- **HTTP Status Codes:**
  - `curl -I https://<domain>/ghost` → `HTTP/2 404` + `x-last-row` header present.
  - `curl -I https://<domain>/deep/lost/page` → `HTTP/2 404` + distinct `x-last-row` header.
  - `curl -I https://<domain>/` → `HTTP/2 200`.
  - No `301`/`302`/`307`/`308` redirects on broken URLs.
- **Zero-JS SSR Determinism:**
  - `curl -s https://<domain>/ghost` and `curl -s https://<domain>/deep/lost/page` render distinct seeded pattern rows directly in HTML without JavaScript enabled.
- **Console & Network Hygiene:**
  - Playwright listener on `page.on('console')` (`error`) and `page.on('pageerror')` and `response.status() >= 400` (excluding the intentional document `404`) → **0 console errors**, **0 broken sub-resources**.
- **Mobile & Desktop Responsiveness:**
  - Tested at `375×812` (mobile) and `1440×900` (laptop): zero horizontal scroll (`scrollWidth <= innerWidth`), touch targets ≥ `44×44px`, fixed "Bind off → Home" never obscures pattern text or door controls.
- **Offline Service Worker (404 preserved):**
  - Visit `/` once online to register `/sw.js`, switch browser context to `offline: true`, navigate to `/offline/ghost/route` → Service Worker responds with `status === 404`, renders the fallback haunted pattern UI, and "Bind off → Home" navigates back to cached `/`.
- **Accessibility (`axe-core` + Manual Keyboard/AT):**
  - `@axe-core/playwright` scan reports **0 critical/serious/moderate violations**.
  - Complete end-to-end journey (reveal rows → pull thread → cut with scissors → follow spider thread / click Home → toggle mute → switch language EN/HI/ES) using **keyboard only** (`Tab`, `Enter`, `Space`).
  - `prefers-reduced-motion: reduce` emulated in Playwright: triangle eye remains centered, animations disabled, yarn unravel snaps cleanly to final state.
- **Performance (Lighthouse CI):**
  - Mobile & Desktop Performance ≥ 95, Accessibility = 100, Best Practices = 100, SEO ≥ 90 (with `noindex` respected for 404).

---

## 3. Scope Cut-Line (MUST / SHOULD / COULD)

### MUST (Ship by Hour 6–12; non-negotiable core)

- Next.js App Router project with `app/not-found.tsx` + root `proxy.ts` (Next 16) / `middleware.ts` (Next 15) forwarding `x-pathname` and setting `X-Last-Row` response header.
- Real HTTP `404` for shallow (`/ghost`), nested (`/deep/lost/page`), and arbitrary depth routes.
- Valid `200` routes for "It Knows the Way Back" targets: `/`, `/patterns`, `/archive`, `/about`.
- Deterministic URL-to-pattern engine (`src/lib/prng.ts`, `src/lib/pattern-engine.ts`) mapping each path segment to a row, palette, and creature traits.
- Live-built layered 3D crocheted creature (pre-rendered Blender Cycles transparent `.webp` sprites + CSS/SVG tint & stitch overlays) assembled row-by-row (doll body, bulging button eyes, red felt tongue, yarn tears).
- Spider web navigation weaving each URL segment into clickable parent links (`/deep/lost`, `/deep`, `/`), pairing a 3D crocheted spider sprite with dynamic clickable inline SVG threads.
- Stitched door ending: drag or press `Enter` on red thread control → doll head swaps to `doll-unraveled.webp` + `yarn-pile.webp` (zero gore) → activate blunt craft scissors → door swaps to `door-open.webp` to `/`.
- Always-visible fixed **"Bind off → Home"** link + plain-language error explanation.
- Full keyboard accessibility, `aria-live`, `prefers-reduced-motion`, high contrast.
- Deployed live on Vercel by **Hour 6**.

### SHOULD (Ship Hours 7–16; major rubric boosters & core side quests)

- **Return-visit memory (`localStorage`):** Visit 2 quotes previous lost URL in a row; Visit 3 weaves visitor into the stitch count and unlocks hidden Row Ω.
- **It Knows the Way Back:** `fastest-levenshtein` fuzzy matching against known routes (`/`, `/patterns`, `/archive`, `/about`), surfaced by the spider when distance ≤ 3.
- **Crow Narrator + Sound With a Mute:** Perched crow SVG + Web Audio API tape hiss/hum/crow caw + `speechSynthesis` eerie narration; **starts muted**, visible mute toggle, full transcript in DOM & `aria-live`.
- **Triangle Eye Emblem:** Blinking all-seeing triangle eye (no forbidden terms) whose pupil tracks pointer or `document.activeElement` focus rect; freezes under `prefers-reduced-motion`.
- **Lost in Three Languages:** English (`en`), Hindi (`hi`), and Spanish (`es`) via static JSON dictionaries (`src/i18n/{en,hi,es}.json`) with `<html lang>` update and instant switcher. _(Spanish chosen as 3rd language so Latin glyph coverage stays fast with local fonts, avoiding multi-MB CJK font downloads.)_

### COULD (Ship Hours 16–20 if ahead of schedule; polish & bonus quests)

- **Works Offline:** Hand-written `public/sw.js` precaching `/`, `/patterns`, `/archive`, `/about`, and `/offline-404` shell, returning `new Response(html, { status: 404, headers: ... })` for missing routes while offline.
- **A Secret for the Curious:** Hidden key sequence (`b i n d` or `↑ ↑ ↓ ↓` / `4 0 4`) revealing an extra cursed pattern appendix + `X-Last-Row` curl easter egg.
- **Out-of-Page Weirdness:** `visibilitychange` swaps `document.title` when tab is hidden (_"stitch dropped — come back"_); per-seed dynamic inline SVG `<link rel="icon">` data URI.

### EXPLICITLY CUT (Do Not Build)

- **Public Guestbook:** Skipped intentionally—requires backend persistence and content moderation, risking hostile/unmoderated text violations.
- **External audio/video/font CDNs:** Zero third-party network calls to eliminate broken-asset risk and keep offline/3G speed instant.

---

## 4. Tech Decisions & Justification

| Decision Area          | Choice                                                           | Alternative Rejected                           | One-Line Justification                                                                                                                                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework & Host**   | Next.js App Router + TS on Vercel                                | Static SPA / Vite                              | Required by tech decision; `not-found.tsx` + `proxy.ts`/`middleware.ts` guarantees genuine server HTTP `404` status and zero-JS SSR per pathname.                                                                                                         |
| **Animation**          | CSS-only (`@keyframes` + CSS vars)                               | Framer Motion (`motion`)                       | Zero JS bundle overhead, works before hydration, and respects `@media (prefers-reduced-motion: reduce)` with a single CSS block.                                                                                                                          |
| **Audio**              | Raw Web Audio API + `speechSynthesis`                            | Tone.js                                        | Avoids ~150 KB+ library weight; custom oscillator hum, filtered noise tape hiss, and pitch-shifted caw/narration take <120 lines.                                                                                                                         |
| **Visuals / Creature** | Pre-rendered Blender Cycles `.webp` layers + inline SVG overlays | Real-time `.glb` (Three.js/R3F) or Rive/Lottie | Delivers super-realistic fuzzy yarn Cycles lighting with zero 600 KB WebGL bundle, instant zero-JS SSR (`<img>`), 60 FPS on low-end mobile, and crisp dynamic SVG overlays for clickable spider web threads, cursor-tracking pupil, and draggable thread. |
| **Offline / SW**       | Hand-written `public/sw.js`                                      | Serwist / Workbox                              | Full control to construct `new Response(body, { status: 404 })` for missing URLs offline without Workbox precache routing swallowing 404s into 200s.                                                                                                      |
| **Styling**            | CSS Modules + `globals.css` tokens                               | Tailwind CSS                                   | Zero extra build config or utility-purge surprises, clean semantic naming for complex SVG/state animations, minimal CSS payload.                                                                                                                          |
| **PRNG**               | Inline 15-line `mulberry32` + FNV-1a                             | `seedrandom`                                   | Deterministic 32-bit seeded PRNG with zero npm dependency and full TypeScript typing.                                                                                                                                                                     |
| **Fuzzy Match**        | `fastest-levenshtein`                                            | Custom DP / Fuse.js                            | Tiny (~1 KB), fast exact edit-distance matching for route slug suggestions.                                                                                                                                                                               |

**Exact Dependencies (`package.json`):**

- **Runtime:** `next`, `react`, `react-dom`, `fastest-levenshtein`
- **Dev:** `typescript`, `@types/react`, `@types/react-dom`, `@types/node`, `eslint`, `eslint-config-next`, `prettier`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`

---

## 5. Architecture & Folder Tree

### Request & Rendering Flow

1. Browser/judge requests `/deep/lost/page`.
2. Root `proxy.ts` (Next 16) / `middleware.ts` (Next 15) intercepts all non-static page requests:
   - Reads `request.nextUrl.pathname`.
   - Computes deterministic `X-Last-Row` preview line from `hashPathname(pathname)`.
   - Sets request header `x-pathname` and forwards via `NextResponse.next({ request: { headers } })`.
   - Attaches `X-Last-Row` header to the response.
3. Next.js matches no route → invokes `src/app/not-found.tsx` with **HTTP `404 Not Found`**.
4. `src/app/not-found.tsx` (Server Component) calls `await headers()`, reads `x-pathname`, runs `generatePattern(pathname)` deterministically on the server, and streams full semantic HTML (pattern rows, SVG creature, spider parent-route links, plain-language explanation, "Bind off → Home").
5. Client island (`PatternBookClient.tsx`) hydrates without DOM mismatch, attaches interactive progression (`Enter`/click to stitch rows, pointer/focus tracking on triangle eye, red-thread drag/Enter unravel + scissors cut, crow Web Audio toggle, language switch, `localStorage` visit 2/3 enhancements, visibility title/favicon swap, and `/sw.js` registration).

### Folder Tree

```text
d:\404\
├── package.json
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── .prettierrc
├── playwright.config.ts
├── lighthouserc.json
├── README.md
├── public/
│   ├── sw.js                         # Hand-written SW returning HTTP 404 offline + precaching 3D .webp layers
│   └── assets/                       # Local transparent Blender Cycles .webp sprites (<= 60 KB each)
│       ├── doll-base.webp
│       ├── doll-unraveled.webp
│       ├── yarn-pile.webp
│       ├── eye-bone.webp
│       ├── eye-horn.webp
│       ├── eye-brass.webp
│       ├── tongue-felt.webp
│       ├── tear-left.webp
│       ├── tear-right.webp
│       ├── tri-frame.webp
│       ├── tri-blink.webp
│       ├── crow-idle.webp
│       ├── crow-caw.webp
│       ├── spider-idle.webp
│       ├── spider-weave.webp
│       ├── door-closed.webp
│       ├── door-open.webp
│       ├── scissors-open.webp
│       ├── scissors-snip.webp
│       └── bg-wool-tile.webp
└── src/
    ├── proxy.ts                      # (or middleware.ts on Next 15) forwards x-pathname + X-Last-Row
    ├── app/
    │   ├── globals.css               # Design tokens, high-contrast palette, reduced-motion rules
    │   ├── layout.tsx                # Local/next/font setup, base metadata, SW registration
    │   ├── page.tsx                  # Valid 200 Home ("The Pattern Index")
    │   ├── patterns/page.tsx         # Valid 200 route for fuzzy-match target
    │   ├── archive/page.tsx          # Valid 200 route for fuzzy-match target
    │   ├── about/page.tsx            # Valid 200 route for fuzzy-match target
    │   ├── not-found.tsx             # Server Component reading x-pathname, real 404 status
    │   └── not-found.module.css      # Responsive mobile/desktop layout & stitch animations
    ├── components/
    │   ├── PatternBookClient.tsx     # Interactive state orchestrator & keyboard shortcuts
    │   ├── EscapeBar.tsx             # Fixed "Bind off -> Home" + mute + language toggles
    │   ├── CreatureStage.tsx         # Layered 3D .webp doll, button eyes, felt tongue, yarn tears, yarn pile
    │   ├── TriangleEye.tsx           # 3D tri-frame + blinking lid + cursor/focus tracking SVG/DOM pupil
    │   ├── SpiderWeb.tsx             # 3D spider sprite + dynamic clickable SVG threads + fuzzy suggestion
    │   ├── CrowNarrator.tsx          # 3D crow idle/caw sprites + transcript + aria-live region
    │   └── StitchedDoor.tsx          # 3D closed/open door + draggable/Enter SVG red thread & 3D scissors
    ├── lib/
    │   ├── prng.ts                   # fnv1aHash() + mulberry32()
    │   ├── pattern-engine.ts         # URL-to-pattern deterministic generator & palettes
    │   ├── fuzzy-route.ts            # fastest-levenshtein matcher against VALID_ROUTES
    │   ├── audio-engine.ts           # Web Audio hum/hiss/caw + speechSynthesis wrapper
    │   ├── visit-memory.ts           # localStorage read/write (visit 1/2/3, muted, lang, secret)
    │   └── favicon.ts                # Per-seed inline SVG data-URI favicon & title visibility handler
    ├── i18n/
    │   ├── types.ts                  # Dictionary schema
    │   ├── en.json                   # English UI + pattern voice lines
    │   ├── hi.json                   # Hindi UI + translated pattern/home lines
    │   └── es.json                   # Spanish UI + translated pattern/home lines
    └── tests/
        ├── 404-status.spec.ts        # Playwright HTTP 404 shallow/nested + X-Last-Row + console/assets
        ├── interaction-a11y.spec.ts  # Keyboard flow, door unravel, axe-core, reduced-motion, mobile
        └── offline-sw.spec.ts        # Service worker offline 404 status & home recovery
```

---

## 6. Data Model

### Seed & Pattern Schema (`src/lib/pattern-engine.ts`)

```ts
export type CreaturePart =
  'foundation_ring' | 'doll_body' | 'button_eyes' | 'felt_tongue' | 'yarn_tears' | 'stitched_door';

export interface SeedPalette {
  id: 'ash-crimson' | 'bone-indigo' | 'moss-rust' | 'soot-ochre';
  bg: string;
  surface: string;
  ink: string;
  accent: string;
  yarnPrimary: string;
  yarnSecondary: string;
}

export interface PatternRow {
  rowNumber: number;
  segment: string; // e.g. "deep", "lost", "page"
  stitchCode: string; // e.g. "R3: ch 3, sc 6 into the hollow"
  horrorLine: string; // Dry instructional horror sentence
  revealsPart: CreaturePart; // SVG group revealed when row is reached
  isHidden?: boolean; // True for Visit 3 or Konami/secret row
}

export interface GeneratedPattern {
  seed: number; // 32-bit FNV-1a hash of normalized pathname
  pathname: string;
  segments: string[]; // Empty [] if root-level typo; ["ghost"] => 1; ["deep","lost","page"] => 3
  palette: SeedPalette;
  eyeVariant: 'asymmetric' | 'wide-button' | 'cross-stitch';
  tearSide: 'left' | 'right' | 'both';
  rows: PatternRow[];
  lastRowHeader: string; // Safe ASCII string for X-Last-Row HTTP header
}
```

### LocalStorage Schema (`src/lib/visit-memory.ts`)

Key: `unfinished_pattern_v1` (zero external trackers, strictly local browser storage).

```ts
export interface VisitMemory {
  visitCount: number; // Incremented once per 404 page load (client effect)
  lastBrokenUrl: string | null; // Quoted back on Visit 2+
  seenUrls: string[]; // Capped at last 5 pathnames to avoid bloat
  muted: boolean; // Always defaults to true
  lang: 'en' | 'hi' | 'es'; // Selected UI/pattern language
  secretUnlocked: boolean; // Set true when secret key sequence entered
}
```

---

## 7. Hour-by-Hour 24h Schedule

**Sprint Anchor:** Kickoff `29 Nov 2026 17:17 IST` (H0) → Submission Window `30 Nov 2026 05:17–17:17 IST` (H12–H24).

| Hours       | IST Time    | Milestone & Exact Work                                                                                                                                                                                                                    | Checkpoint                                                                             |
| ----------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **H0–H1**   | 17:17–18:17 | Scaffold Next.js TS app (`npx create-next-app@latest`), configure ESLint/Prettier/Playwright/axe, install `fastest-levenshtein`, init GitHub public repo.                                                                                 | `npm run dev` boots cleanly                                                            |
| **H1–H3**   | 18:17–20:17 | Implement `proxy.ts`/`middleware.ts` (`x-pathname` + `X-Last-Row`), `src/lib/prng.ts`, `src/lib/pattern-engine.ts`, `src/app/not-found.tsx`, valid routes (`/`, `/patterns`, `/archive`, `/about`), and `EscapeBar`.                      | **CP1:** `curl -I /ghost` & `/deep/lost/page` return real `404` with distinct SSR text |
| **H3–H5**   | 20:17–22:17 | Generate/clean 3D crocheted objects (AI 3D + Blender Cycles transparent `.webp` exports into `public/assets/`) while coding `CreatureStage`, `SpiderWeb`, `TriangleEye`, and `StitchedDoor` layered components with CSS-only transitions. | **CP2:** Full interactive flow works mouse + keyboard on localhost                     |
| **H5–H6**   | 22:17–23:17 | **DEPLOY BY HOUR 6 RULE:** Connect repo to Vercel, deploy production preview, verify live `curl -I` status codes and mobile layout on real URL.                                                                                           | **CP3 (Live Deploy):** Live URL + broken URL verified on Vercel                        |
| **H6–H9**   | 23:17–02:17 | Build `visit-memory.ts` (Visit 2 URL quote, Visit 3 stitch + hidden row), `fuzzy-route.ts`, `CrowNarrator.tsx` + `audio-engine.ts` (Web Audio hum/hiss/caw + `speechSynthesis`, muted default).                                           | **CP4:** Visit 1/2/3 mutations & muted audio toggle verified                           |
| **H9–H12**  | 02:17–05:17 | Implement 3-language dictionaries (`en.json`, `hi.json`, `es.json`), out-of-page weirdness (`favicon.ts` + visibility title), secret key sequence, and `public/sw.js` offline 404.                                                        | **CP5 (H12 Feature Freeze):** Submission window opens; all features complete           |
| **H12–H15** | 05:17–08:17 | Write & run Playwright suite (`404-status.spec.ts`, `interaction-a11y.spec.ts`, `offline-sw.spec.ts`) + `@axe-core/playwright` + `prefers-reduced-motion` + mobile `375px` checks.                                                        | **CP6:** Automated tests 100% green                                                    |
| **H15–H18** | 08:17–11:17 | Run Lighthouse CI, optimize SVG node counts/CSS, verify zero console errors and zero 404 sub-assets across live Vercel deployment.                                                                                                        | **CP7:** Lighthouse A11y = 100, Perf ≥ 95                                              |
| **H18–H21** | 11:17–14:17 | Finalize `README.md`, build-story writeup, AI/OSS disclosure table, and record optional 60-second screen recording demonstrating Visit 1 → Visit 3 → offline 404.                                                                         | **CP8:** All submission assets ready                                                   |
| **H21–H23** | 14:17–16:17 | Cross-device smoke test (phone + laptop), clean `git status`, push final tag, verify live URL + broken URL with `curl -I`.                                                                                                                | **CP9:** Pre-submit checklist 100% signed off                                          |
| **H23–H24** | 16:17–17:17 | Submit form before `17:17 IST` cutoff; keep 1h buffer for upload/network hiccups.                                                                                                                                                         | **SUBMITTED**                                                                          |

---

## 8. Risk Register & Mitigations

| Risk                                                                                  | Likelihood | Impact   | Mitigation                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------- | ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js `not-found.tsx` statically cached** (all broken URLs show identical text)   | High       | Critical | Force dynamic rendering in `src/app/not-found.tsx` via `await headers()` reading `x-pathname` from `proxy.ts`/`middleware.ts`; verify with `curl -s` on `/ghost` vs `/deep/lost/page`.                                                                            |
| **SSR/CSR hydration mismatch** from `localStorage` visit counts or client URL reading | High       | High     | Render deterministic Visit-1 server HTML strictly from `x-pathname`; apply Visit 2/3 rows and `localStorage` overrides only inside `useEffect` post-mount.                                                                                                        |
| **Service Worker returns HTTP 200** for offline 404 routes                            | Medium     | Critical | Never `return caches.match('/offline')` directly; explicitly construct `new Response(html, { status: 404, statusText: 'Not Found', headers: { 'Content-Type': 'text/html; charset=utf-8' } })` and assert `response.status() === 404` in Playwright offline test. |
| **Browser blocks Web Audio autoplay** and throws console warning/error                | High       | Medium   | Default state is `muted = true`; instantiate `AudioContext` only inside the user's click/keypress handler on the Crow mute toggle; wrap `speechSynthesis` in feature-detect + `try/catch`.                                                                        |
| **Gore creep** during art/copy generation (blood, brains, knives)                     | Medium     | Critical | Enforce strict vocabulary/visual rule: red yarn/felt only (never blood), yarn pile unravel (never brain/organs), blunt craft scissors (never knives); audit all 30 pattern lines against safety checklist.                                                        |
| **3D sprite payload bloat or missing `.webp` asset**                                  | Medium     | High     | Budget every sprite ≤ 60 KB (`1024×1024` hero, `512×512` props, WebP q85), precache all `public/assets/*.webp` in `sw.js`, and assert zero failed asset requests in Playwright.                                                                                   |
| **AI 3D mesh artifacts or inconsistent lighting**                                     | Medium     | Medium   | Clean topology & unify matte wool shader + fixed warm-left/cool-right Cycles studio rig in Blender; document exact AI 3D tool used in `final.md` disclosure table.                                                                                                |
| **Next 15 vs Next 16 `middleware.ts` / `proxy.ts` naming**                            | Medium     | Medium   | Inspect installed `next` version during H0 scaffold (`node -p "require('./node_modules/next/package.json').version"`): use `src/proxy.ts` if Next 16+, `src/middleware.ts` if Next 15.                                                                            |

---

## 9. Implementation Task List

### Phase 1: Foundation & Real 404 (H0–H3)

- [x] Initialize Next.js App Router + TypeScript project in `d:\404` (Next `16.4.6`, React `19.2.x`).
- [x] Install runtime & test dependencies (`fastest-levenshtein`, `prettier`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`; run `npx playwright install chromium` before E2E tests).
- [x] Create [src/proxy.ts](file:///d:/404/src/proxy.ts) (Next 16) to forward `x-pathname` and attach `X-Last-Row` header on missing routes.
- [x] Create [src/lib/prng.ts](file:///d:/404/src/lib/prng.ts) (`fnv1aHash`, `mulberry32`) and [src/lib/pattern-engine.ts](file:///d:/404/src/lib/pattern-engine.ts) (`generatePattern`).
- [x] Create [src/lib/fuzzy-route.ts](file:///d:/404/src/lib/fuzzy-route.ts) matching unknown slugs against `['/', '/patterns', '/archive', '/about']`.
- [x] Build valid `200` pages (`src/app/page.tsx`, `src/app/patterns/page.tsx`, `src/app/archive/page.tsx`, `src/app/about/page.tsx`).
- [x] Build [src/app/not-found.tsx](file:///d:/404/src/app/not-found.tsx) (Server Component calling `await headers()`) + [src/components/EscapeBar.tsx](file:///d:/404/src/components/EscapeBar.tsx) ("Bind off → Home").

### Phase 2: 3D Crocheted Assets, Interactive Layers & Core Loop (H3–H6)

- [x] Export transparent 3D crocheted `.webp` layers (`doll-base`, `doll-unraveled`, `yarn-pile`, `eye-bone`, `eye-horn`, `eye-brass`, `tongue-felt`, `tear-left`, `tri-frame`) into `public/assets/`.
- [x] Implement [src/components/CreatureStage.tsx](file:///d:/404/src/components/CreatureStage.tsx) (layered 3D `.webp` doll body, button eyes, felt tongue, yarn tears, unraveled yarn pile, CSS seed tinting).
- [x] Implement [src/components/TriangleEye.tsx](file:///d:/404/src/components/TriangleEye.tsx) (3D triangle frame + blink lid + SVG/DOM pupil tracking pointer/focus, static on reduced motion).
- [x] Implement [src/components/SpiderWeb.tsx](file:///d:/404/src/components/SpiderWeb.tsx) (SVG spider + dynamic SVG web threads linking to parent routes + fuzzy suggestion thread).
- [x] Implement [src/components/StitchedDoor.tsx](file:///d:/404/src/components/StitchedDoor.tsx) (SVG stitched closed/open door + drag/`Enter` red thread → unravel head → activate rounded craft scissors → open door to `/`).
- [ ] Deploy to Vercel by **Hour 6** and test `curl -I` on shallow and nested 404s.

### Phase 3: Memory, Audio, i18n & Side Quests (H6–H12)

- [x] Implement [src/lib/visit-memory.ts](file:///d:/404/src/lib/visit-memory.ts) and Visit 2 / Visit 3 pattern mutations in [src/components/PatternBookClient.tsx](file:///d:/404/src/components/PatternBookClient.tsx).
- [x] Implement [src/lib/audio-engine.ts](file:///d:/404/src/lib/audio-engine.ts) and [src/components/CrowNarrator.tsx](file:///d:/404/src/components/CrowNarrator.tsx) (starts muted, Web Audio hum/hiss/caw + `speechSynthesis`, full on-screen transcript + `aria-live`).
- [x] Add `src/i18n/en.json`, `src/i18n/hi.json`, `src/i18n/es.json` + language switcher.
- [x] Add [src/lib/favicon.ts](file:///d:/404/src/lib/favicon.ts) (per-seed inline SVG favicon + `visibilitychange` title mutation).
- [x] Add secret key sequence listener (`bind` / `404`) revealing hidden cursed appendix row.
- [x] Write [public/sw.js](file:///d:/404/public/sw.js) and register it in client layout to serve offline `404` responses.

### Phase 4: Verification & Submission (H12–H24)

- [x] Write Playwright tests (`404-status.spec.ts`, `interaction-a11y.spec.ts`, `offline-sw.spec.ts`) and run `npx playwright test` (6/6 passed).
- [ ] Configure [lighthouserc.json](file:///d:/404/lighthouserc.json) (created) and run `npx lhci autorun`.
- [x] Run `npx eslint .`, `npx prettier --check .`, and `npm run build` (0 errors, 0 warnings).
- [ ] Prepare `README.md`, build story, AI/OSS disclosure, and 60s screen recording.
- [ ] Verify live URL and broken URL on Vercel with `curl -I`, then submit before `30 Nov 2026 17:17 IST`.
