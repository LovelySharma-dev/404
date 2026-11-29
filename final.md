# Submission Pack: The Unfinished Pattern (`final.md`)

> **Event:** haX.baby "404 Hackathon" (Transmission 002)  
> **World:** Haunted — _"The Last Transmission"_  
> **Note:** Replace `<YOUR_DOMAIN>` and `<YOUR_GITHUB_URL>` placeholders below once deployed and pushed, and fill in the exact AI 3D generator name you used in the disclosure table.

---

## 1. Polished `README.md` (Ready to Paste into Repo Root)

````markdown
# The Unfinished Pattern — Haunted 404

> _Row 4: ch 3, sc into the eye. The eye blinks. Do not count the stitches that are counting you._  
> _Row 5: you were not in the pattern. Fasten off anyway._

**The Unfinished Pattern** turns every missing URL into a haunted, tactile 3D crocheted pattern book with a missing stitch. Every broken path deterministically hashes into its own wool palette, mismatched doll anatomy, and dry crochet-notation horror—while keeping a real HTTP `404` status and clear, accessible paths back home.

---

## How to Test the Broken URLs

Replace `https://<YOUR_DOMAIN>` with the live deployment URL (or `http://localhost:3000` locally):

1. **Shallow missing route (`/ghost`):**  
   `https://<YOUR_DOMAIN>/ghost` → Renders a short 1-row pattern in the `ash-crimson` palette with mismatched bone buttons.
2. **Nested missing route (`/deep/lost/page`):**  
   `https://<YOUR_DOMAIN>/deep/lost/page` → Renders a 3-row pattern with distinct creature traits, a 3-thread clickable spider web (`/deep/lost`, `/deep`, `/`), and a different `X-Last-Row` header.
3. **Typo route ("It Knows the Way Back"):**  
   `https://<YOUR_DOMAIN>/paterns` → Spider highlights a dashed suggestion thread to the real route `/patterns`.
4. **Verify real HTTP `404` status (no `200` or redirects):**
   ```bash
   curl -I https://<YOUR_DOMAIN>/ghost
   curl -I https://<YOUR_DOMAIN>/deep/lost/page
   ```
   Both return `HTTP/2 404` and a route-specific `x-last-row` response header.
5. **Return-visit memory (`localStorage` only, zero trackers):**  
   Visit a second broken URL to see your previous lost path quoted back in a row. Visit a third time to appear as a stitch in the pattern and unlock hidden Row 25–27.

---

## Run Locally

### Prerequisites

- Node.js 20+
- npm 10+

### Install & Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000/ghost` or `http://localhost:3000/deep/lost/page`.

### Production Build & Automated Checks

```bash
npm run build
npm run start
npx eslint .
npx prettier --check .
npx playwright test
npx lhci autorun
```

---

## Architecture

- **Framework:** Next.js (App Router) + TypeScript + CSS Modules, hosted on Vercel.
- **Real 404 + Zero-JS SSR:** `src/proxy.ts` (or `src/middleware.ts`) forwards the requested pathname in `x-pathname` and sets `X-Last-Row` on the response. `src/app/not-found.tsx` reads `await headers()` on the server so `/ghost` and `/deep/lost/page` render distinct seeded patterns even with JavaScript disabled, while returning genuine HTTP `404`.
- **Deterministic URL-to-Pattern Engine:** `fnv1aHash` + `mulberry32` (`src/lib/prng.ts`, `src/lib/pattern-engine.ts`) maps each URL segment to a pattern row, color palette, button-eye style, and yarn-tear side.
- **3D Crocheted Layering + SVG Controls:** Pre-rendered Blender Cycles transparent `.webp` sprites in `public/assets/` (`doll-base`, `doll-unraveled`, `yarn-pile`, `eye-*`, `tongue-felt`, `tear-*`, `crow-*`, `spider-*`, `door-*`, `scissors-*`) layered beneath crisp interactive SVG overlays (cursor/focus-tracking triangle pupil, clickable spider parent-route web, draggable/Enter red yarn thread).
- **Offline 404 Service Worker:** Hand-written `public/sw.js` caches the shell and 3D `.webp` assets and explicitly returns `new Response(html, { status: 404 })` for missing routes while offline.

---

## Accessibility Notes

- **Keyboard Navigation:** Full `Tab` / `Enter` / `Space` / `Arrow` progression across row reveals, red-thread unravel slider, craft scissors door-cut, spider parent links, mute toggle, and language selector.
- **Always-Visible Escape:** Fixed **"Bind off → Home"** link (`<a href="/">`) at the top of the viewport works in a fresh tab with zero browser history, paired with plain-language explanation (_"This page was never crocheted. The pattern skipped it."_).
- **Screen Readers:** New pattern rows and Crow Narrator lines update inside a visible `aria-live="polite"` region.
- **Motion & Contrast:** `@media (prefers-reduced-motion: reduce)` freezes all idle breathing, blinks, and triangle-eye tracking. All four seeded palettes pass WCAG AA/AAA (`4.95:1` to `16.42:1` contrast).
- **Safe Audio:** Starts **muted by default**. Unmuting triggers raw Web Audio synthesis (55Hz/110Hz room hum, filtered tape hiss, crow caw) + `speechSynthesis`; full transcript stays visible on screen at all times.

---

## Side Quests Implemented

- [x] **It Knows the Way Back:** `fastest-levenshtein` fuzzy matches broken slugs against `/`, `/patterns`, `/archive`, and `/about`, weaving a suggested recovery thread in the spider web.
- [x] **Sound With a Mute:** Muted-by-default Web Audio + `speechSynthesis` Crow Narrator with visible mute button and live transcript.
- [x] **Works Offline (Status 404):** `public/sw.js` serves the offline 404 pattern page with HTTP `404` status preserved.
- [x] **A Secret for the Curious:** Type `404` or `bind` on the keyboard to unlock hidden appendix rows, and inspect HTTP headers (`curl -I`) for `X-Last-Row`.
- [x] **Lost in Three Languages:** Instant switcher for English (`en`), Hindi (`hi`), and Spanish (`es`) via lightweight JSON dictionaries.
- _Intentionally skipped:_ Public Guestbook (omitted to avoid unmoderated user-generated content and keep the experience strictly backend-free and safe).
````

---

## 2. Short Story (Theme, Idea & Build)

> **Theme & Idea:**  
> Most 404 pages either apologize politely or throw a meme at you. For the **Haunted ("The Last Transmission")** world, I wanted a 404 page that feels like opening an abandoned craft book whose instructions quietly realize you are watching them. Crochet patterns already read like eerie rituals—clipped abbreviations (`ch 3, sc into the eye`, `dec`, `fasten off`) delivered in an utterly dry, matter-of-fact tone. By making every missing URL segment generate a new row in the pattern, `/ghost` and `/deep/lost/page` become completely different handmade dolls stitched together in real time—complete with a blinking triangle eye, a perched crow narrator, a spider weaving clickable parent-route threads back up the URL tree, and an ending where pulling a loose red thread unravels the doll's head into a harmless pile of coiled wool (zero gore) so rounded embroidery scissors can snip open the stitched door home.
>
> **How It Was Built:**  
> Built in a 24-hour sprint with **Next.js (App Router)**, **TypeScript**, and **CSS Modules** on Vercel. To keep real HTTP `404` semantics intact even without client JavaScript, a root `proxy.ts` forwards the requested pathname to `app/not-found.tsx` via request headers and stamps a deterministic `X-Last-Row` header onto the response. For the super-realistic fuzzy wool look without shipping a heavy WebGL runtime that could lag on slow phones, hero crocheted elements (`doll-base`, `doll-unraveled`, `yarn-pile`, `eye-bone`, `eye-horn`, `eye-brass`, `tongue-felt`, `tear-left`, `tri-frame`) were generated as studio-lit 3D renders via AI image generation and flood-fill converted via Python Pillow into transparent `.webp` layers, paired with responsive inline SVG controls (crow narrator, dynamic spider web, stitched door, rounded craft scissors), raw Web Audio synthesis, `fastest-levenshtein` route recovery, and a custom Service Worker that still returns status `404` offline.

---

## 3. AI Tools & Open-Source Disclosure Table

| Tool / Asset                                                    | Type                    | License / Terms           | Exact Role in This Project                                                                                                                                                                                                       |
| --------------------------------------------------------------- | ----------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Antigravity / Gemini**                                        | AI Coding Assistant     | Commercial / User Session | Sprint planning, architecture docs (`plan.md`, `design.md`, `final.md`), Next.js/TypeScript/Playwright implementation                                                                                                            |
| **Gemini Image Generation (`image-generator`) + Python Pillow** | AI Image + Alpha Tool   | Google Terms / HPND       | Generated 9 studio-lit 3D crocheted sprite renders (`doll-base`, `doll-unraveled`, `yarn-pile`, `eye-bone`, `eye-horn`, `eye-brass`, `tongue-felt`, `tear-left`, `tri-frame`), processed locally into transparent `.webp` layers |
| **Next.js / React / React DOM**                                 | Open-Source Framework   | MIT                       | App Router SSR, `not-found.tsx`, `proxy.ts`/`middleware.ts`, build-time self-hosted font bundling                                                                                                                                |
| **fastest-levenshtein**                                         | Open-Source npm Package | MIT                       | Edit-distance fuzzy matching for "It Knows the Way Back" URL recovery                                                                                                                                                            |
| **Playwright & `@axe-core/playwright`**                         | Open-Source Test Tools  | Apache-2.0 / MPL-2.0      | Automated HTTP 404, offline Service Worker 404, keyboard flow, and WCAG accessibility verification                                                                                                                               |
| **Lighthouse CI (`@lhci/cli`)**                                 | Open-Source Audit Tool  | Apache-2.0                | Automated performance, accessibility, and best-practices checks                                                                                                                                                                  |
| **IBM Plex Mono, Newsreader, Noto Sans Devanagari**             | Open-Source Fonts       | SIL OFL 1.1               | Self-hosted typography for crochet notation, book prose, and Hindi localization                                                                                                                                                  |
| **Custom Web Audio + Inline SVGs**                              | Original Code           | MIT (Repo)                | Synthesized room hum, tape hiss, crow caw, spider web links, and red-thread mechanics (zero external audio files)                                                                                                                |

---

## 4. Submission Form Answers (Copy-Paste Ready)

- **Project Name:** `The Unfinished Pattern`
- **One-Line Tagline:** `A haunted 3D crocheted pattern book where every missing URL stitches a different doll—and pulling the red thread unravels your way home.`
- **World:** `Haunted ("The Last Transmission")`
- **Live URL:** `https://<YOUR_DOMAIN>/`
- **Broken Test URL #1 (Shallow):** `https://<YOUR_DOMAIN>/ghost`
- **Broken Test URL #2 (Nested):** `https://<YOUR_DOMAIN>/deep/lost/page`
- **Typo Test URL (Fuzzy Match):** `https://<YOUR_DOMAIN>/paterns`
- **Public GitHub Repo:** `https://github.com/<YOUR_USER>/<YOUR_REPO>`
- **Side Quests Completed:** `It Knows the Way Back`, `Sound With a Mute`, `Works Offline (HTTP 404)`, `A Secret for the Curious`, `Lost in Three Languages (EN / HI / ES)`
- **Short Story:** _(Paste Section 2 above)_
- **AI & Open-Source Disclosure:** _(Paste Section 3 table above)_

---

## 5. 60-Second Screen-Recording Shot List

| Timestamp     | Visual Action                                                                                                                                                                                                              | On-Screen Highlight / Narration Cue                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **0:00–0:08** | Open terminal + browser side-by-side; run `curl -I https://<YOUR_DOMAIN>/ghost` showing `HTTP/2 404` and `x-last-row`, then load `/ghost` in browser.                                                                      | _"Every missing route returns a genuine HTTP 404—no redirects, no 200 masks."_      |
| **0:08–0:18** | Navigate to `/deep/lost/page`. Show immediate palette shift, 3 distinct seeded rows, and press `Enter` three times to watch the 3D crocheted doll assemble layer by layer (body → button eyes → felt tongue → yarn tears). | _"Each URL segment adds a pattern row and mutates the doll deterministically."_     |
| **0:18–0:28** | Move pointer / `Tab` focus so the Triangle Eye tracks; click **Crow: Muted** to unmute eerie voice + hum; toggle `EN → HI → ES` in the top bar.                                                                            | _"Audio starts muted with full live transcript, plus English, Hindi, and Spanish."_ |
| **0:28–0:38** | Hover/focus the **Spider Web** showing `/deep/lost`, `/deep`, `/`; quickly test `/paterns` to show the dashed fuzzy suggestion back to `/patterns`.                                                                        | _"The spider turns your broken URL into real parent-route escape threads."_         |
| **0:38–0:50** | Drag (or press `Enter` on) the **red thread** → doll head unravels cleanly into coiled yarn pile → click **craft scissors** → stitched door opens to `/`.                                                                  | _"Pull the red thread to unravel the pattern—zero gore—and snip the door home."_    |
| **0:50–0:60** | Visit a 3rd broken URL showing Visit 3 (_"sc 1 you into Row 25"_), then toggle DevTools **Offline** and load `/offline-test` showing status `404` still works offline.                                                     | _"Visit 3 remembers you locally, and the Service Worker still serves 404 offline."_ |

---

## 6. Final Pre-Submit Checklist

### A. HTTP Status & Header Verification (Live Vercel URL)

Run these in PowerShell (`curl.exe -I` avoids PowerShell's `Invoke-WebRequest` alias):

```powershell
curl.exe -s -D - -o NUL https://<YOUR_DOMAIN>/
curl.exe -s -D - -o NUL https://<YOUR_DOMAIN>/ghost
curl.exe -s -D - -o NUL https://<YOUR_DOMAIN>/deep/lost/page
```

- [ ] `/` returns `HTTP/2 200`.
- [ ] `/ghost` returns `HTTP/2 404` (no `location` redirect header) and includes `x-last-row`.
- [ ] `/deep/lost/page` returns `HTTP/2 404` and a **different** `x-last-row` value from `/ghost`.
- [ ] Zero-JS check: `curl.exe -s https://<YOUR_DOMAIN>/ghost` and `/deep/lost/page` contain distinct seeded pattern text in raw HTML.

### B. Automated Quality, Accessibility & Performance Gates

```powershell
npx eslint .
npx prettier --check .
npm run build
npx playwright test
npx lhci autorun
```

- [ ] `npx playwright test` passes: shallow & nested `404` assertions, `0` console errors, `0` failed asset requests, keyboard-only door unravel/cut flow, `axe-core` `0` violations, `prefers-reduced-motion` static eye check, and offline Service Worker `status === 404` check.
- [ ] `npx lhci autorun` confirms Accessibility = `100`, Performance ≥ `95`, Best Practices = `100`.

### C. Manual Device, Repo & Submission Checks

- [ ] **Mobile test (`375×812`):** Tested on real phone or DevTools mobile emulation—no horizontal overflow, `"Bind off → Home"` always visible, thread drag & tap targets ≥ `44×44px`.
- [ ] **Offline test:** Loaded `/` online once, went offline in DevTools Network tab, navigated to `/missing/offline/test` → rendered custom 404 page with `404` status and working link back to `/`.
- [ ] **Gore & safety check:** Confirmed zero blood, zero organs/brains, zero knives/weapons, zero trackers, zero pop-ups.
- [ ] **GitHub repo:** Public visibility enabled, clean `README.md` pasted, `git status` clean, latest commit pushed.
- [ ] **Form submitted** before **30 Nov 2026 17:17 IST** with Live URL, Broken Test URL, GitHub Repo URL, Short Story, AI/OSS Disclosure, and optional 60s video.
