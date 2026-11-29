# Design: The Unfinished Pattern (`design.md`)

> **Aesthetic:** Haunted museum stop-motion craft book. Hyper-tactile, pre-rendered 3D Blender Cycles crocheted objects (`.webp` RGBA layers) staged over dark wool-and-linen book spreads, driven by crisp SVG/CSS interactive mechanics.  
> **Safety Rule:** Weird, uncanny, dry craft horror—zero gore, zero weapons, zero trackers.

---

## 1. Art Direction

### Color Palettes (Exact Hex + Verified WCAG Contrast)

Each broken pathname hashes via `fnv1aHash(pathname)` into one of four deterministic palettes (`SeedPalette`), ensuring `/ghost` and `/deep/lost/page` look unmistakably different on first paint.

| Palette ID                    | Background (`--bg`) | Surface (`--surface`) | Primary Ink (`--ink`) | Muted Ink (`--muted`) | Accent Yarn (`--accent`) | Contrast (Surface vs Ink / Accent)       |
| ----------------------------- | ------------------- | --------------------- | --------------------- | --------------------- | ------------------------ | ---------------------------------------- |
| **`ash-crimson`** _(default)_ | `#0E0D0C`           | `#181513`             | `#F2ECE1`             | `#C4B9A8`             | `#E05A47`                | **15.46 : 1** (AAA) / **4.95 : 1** (AA)  |
| **`bone-indigo`**             | `#0D1017`           | `#151A26`             | `#EDE8DD`             | `#B8C1D1`             | `#8FB8DE`                | **15.57 : 1** (AAA) / **8.35 : 1** (AAA) |
| **`moss-rust`**               | `#0E120E`           | `#161C16`             | `#ECE9DF`             | `#B8C2B4`             | `#D97A54`                | **15.55 : 1** (AAA) / **5.66 : 1** (AA)  |
| **`soot-ochre`**              | `#100F0D`           | `#1A1714`             | `#F3EDE0`             | `#C8BFA8`             | `#E2A93B`                | **16.42 : 1** (AAA) / **8.48 : 1** (AAA) |

- **Focus Ring Token:** `outline: 3px solid #FFF8E7; outline-offset: 3px;` (guarantees ≥ 13:1 contrast across all four palettes).
- **Primary Escape CTA ("Bind off → Home"):** High-contrast inverted yarn tag (`background: var(--ink)`, `color: var(--bg)`, dashed `2px` crimson stitch border) so it never blends into the haunted stage.

### 3D Crocheted & Yarn Texture Pipeline

- **3D Rendering Rig (Blender Cycles):** Warm key directional area light (`3200K`) from upper-left (`-35°, 45°`), cool slate fill (`7500K`) from right, Principled BSDF with `Roughness: 0.88–0.95`, `Subsurface Weight: 0.15` (dry wool scattering), crochet stitch bump/normal map, and sparse stray-fiber hair particles (`0.8mm–1.5mm`) for macro fuzz.
- **Export Specs:** Transparent RGBA `.webp` (`q=88`, `1024×1024` for hero doll/door ≤ 60 KB; `512×512` for eyes/crow/spider/scissors ≤ 35 KB).
- **Seed Tint & Surface Grain:** CSS `filter: hue-rotate(...) saturate(...)` shifts subtle yarn dye tints per URL seed without duplicating image files. Page backdrop layers a `512×512` seamless `bg-wool-tile.webp` (`opacity: 0.14`) under a radial vignette.

### Typography (`next/font/google` — Self-Hosted at Build Time)

Zero runtime external font requests (Next.js bundles `.woff2` files into `.next/static/media`):

- **Pattern Codes & Index UI (`--font-mono`):** `IBM Plex Mono` (`400`, `600`) — used for crochet abbreviations (`R4: ch 3, sc 6`), URL segments, HTTP `404` status badge, and button controls.
- **Book Prose & Horror Voice (`--font-serif`):** `Newsreader` (`400`, `400 italic`, `600`) — used for pattern narrative lines, plain-language explanation, and page headers.
- **Hindi Script Support (`--font-devanagari`):** `Noto Sans Devanagari` (`400`, `600`) — clean Devanagari rendering when `?lang` / switcher selects `hi`.

---

## 2. 3D Sprite & Interactive SVG Component Inventory

Every visual element pairs pre-rendered 3D `.webp` sprites (with inline SVG skeleton fallback if an asset slot is still in production) and lightweight interactive SVG/DOM controls.

| Component (`src/components/`) | Assets Used (`public/assets/`)                                                                                                    | States & Triggers                                                                                                                                                                                                                                                                                 | Animation (CSS-only, GPU `transform`/`opacity`)                                                                                                               |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`CreatureStage.tsx`**       | `doll-base.webp`, `doll-unraveled.webp`, `yarn-pile.webp`, `eye-bone/horn/brass.webp`, `tongue-felt.webp`, `tear-left/right.webp` | **Row 1:** Doll base fades/stitches in.<br>**Row 2:** Mismatched button eyes pop in with `X`-stitch overlay.<br>**Row 3:** Red felt tongue slides out.<br>**Row 4+:** Yarn tears appear.<br>**Unraveled:** `doll-base` swaps to `doll-unraveled` + `yarn-pile` swells on collar.                  | Row reveal: `opacity 0→1` + `translateY(8px→0)` (`280ms ease-out`). Subtle idle breath: `scaleY(1 → 1.015)` (`4.5s infinite`). Disabled under reduced motion. |
| **`TriangleEye.tsx`**         | `tri-frame.webp`, `tri-blink.webp`, SVG `<circle>` pupil                                                                          | **Idle:** Blink every `4.8s`.<br>**Active:** Pupil tracks pointer `(x, y)` or `activeElement` bounding box center (`max ±9px` offset).                                                                                                                                                            | `tri-blink` toggles `opacity: 0 ↔ 1` for `140ms` via CSS `@keyframes`. Pupil uses `transform: translate3d(dx, dy, 0)`. Frozen at `(0,0)` on reduced motion.   |
| **`CrowNarrator.tsx`**        | `crow-idle.webp`, `crow-caw.webp`                                                                                                 | **Muted (default):** `crow-idle`.<br>**Speaking / Cawing:** Toggles `crow-caw` on speech cadence + subtle `rotate(-2deg)` head tilt.                                                                                                                                                              | `180ms` sprite crossfade during narration; zero motion when muted or reduced motion.                                                                          |
| **`SpiderWeb.tsx`**           | `spider-idle.webp`, `spider-weave.webp`, dynamic `<svg>` threads                                                                  | **1 thread per URL segment** (`/deep/lost/page` → `/deep/lost`, `/deep`, `/`).<br>**Fuzzy match thread:** Dashed amber/accent thread if `fastest-levenshtein` finds distance ≤ 3 to `/`, `/patterns`, `/archive`, `/about`.                                                                       | Spider shifts along top thread on hover/focus (`translate3d`); threads stay static and crisp for easy clicking.                                               |
| **`StitchedDoor.tsx`**        | `door-closed.webp`, `door-open.webp`, `scissors-open.webp`, `scissors-snip.webp`, SVG Bézier red thread                           | **Locked:** `door-closed` + taut SVG red thread attached to doll collar.<br>**Pulled (drag ≥ 90px or `Enter`):** Thread unwinds (`stroke-dashoffset`), doll unravels into `yarn-pile`.<br>**Snipped:** `scissors-snip` cuts thread → `door-open` glows warm amber (`#F6D992`) → navigates to `/`. | Thread tension jitter on focus; scissor snip `scale(0.95) rotate(-8deg)` (`160ms`); warm door glow fade-in.                                                   |

---

## 3. Responsive Layout (Desktop & Mobile)

### Desktop (`1440×900`) — Two-Page Open Pattern Book

```text
+------------------------------------------------------------------------------+
| [404 · ROW MISSING]   [Bind off -> Home]       [EN | HI | ES] [Crow: Muted]  | <-- Sticky EscapeBar (56px)
+-----------------------------------+------------------------------------------+
| LEFT PAGE: PATTERN SHEET (48%)    | RIGHT PAGE: 3D STAGE (52%)               |
|                                   |         [Triangle Eye]        [Crow]     |
|  PATTERN #A74F: /deep/lost/page   |                                          |
|  "This page was never crocheted.  |           +------------------+           |
|   The pattern skipped it."        |           |  3D Crocheted    |           |
|                                   |           |  Doll + Eyes     |           |
|  [R1] foundation_ring ...         |           |  + Felt Tongue   |           |
|  [R2] doll_body ...               |           |  + Yarn Tears    |           |
|  [R3] button_eyes ...             |           +------------------+           |
|  [> Stitch next row (Enter)]      |                                          |
|                                   |  (o) Spider + SVG Web Escape Threads:    |
|  --- END OF PATTERN ---           |    -- /deep/lost   -- /deep   -- /       |
|  [Pull red thread] -> [Cut]       |    -- Did you mean /patterns?            |
+-----------------------------------+------------------------------------------+
| Crow Transcript (aria-live="polite"): "Row 3: ch 2, sew mismatched horn..."  |
+------------------------------------------------------------------------------+
```

### Mobile (`375×812`) — Single Vertical Stack

1. **Sticky Top `EscapeBar` (`52px`):** `"Bind off → Home"` on left (`min-width: 148px`, `44px` height), compact `[EN/HI/ES]` + `[Sound]` buttons on right.
2. **Header + Plain-Language Explanation:** `HTTP 404` stamp + `"This page was never crocheted. The pattern skipped it."`
3. **Compact 3D Stage (`280px` height):** Centered doll layers with Triangle Eye pinned top-left and Crow pinned top-right (no overlap).
4. **Interactive Pattern Rows + `"Stitch Next Row"` CTA (`48px` tap target).**
5. **Stitched Door Controls:** `"Pull Red Thread"` button/slider → `"Snip with Craft Scissors"` → `"Step Through Door → Home"`.
6. **Spider Web Parent Links:** Stacked `44px`-tall stitched link pills + fuzzy suggestion pill.
7. **Visible Crow Transcript Bar** at bottom.

---

## 4. Interaction Map (Mouse, Touch, Keyboard, Screen Reader)

| Element                  | Mouse / Touch                                              | Keyboard                                                              | Screen Reader (`ARIA`)                                                                                                        |
| ------------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Bind off → Home**      | Click / tap anytime                                        | `Tab` (first focusable link in DOM) + `Enter`                         | `<a href="/">Bind off and return Home</a>`                                                                                    |
| **Reveal Next Row**      | Click `"Stitch next row"` button                           | `Enter` or `Space` on button (or `ArrowDown` inside pattern sheet)    | Button announces `aria-label="Reveal row 3 of 5"`; new row appends inside `aria-live="polite"` `<ol>`                         |
| **Triangle Eye**         | Pupil follows cursor coordinates                           | Pupil moves toward currently focused element's center                 | `aria-hidden="true"` (decorative emblem)                                                                                      |
| **Crow Narrator Toggle** | Click/tap mute pill                                        | `Tab` + `Enter` / `Space` (or shortcut `m`)                           | `<button aria-pressed={unmuted}>Crow voice: Muted / Active</button>`; full text in `<div role="status" aria-live="polite">`   |
| **Spider Web Threads**   | Click/tap any woven thread link or fuzzy match             | `Tab` through `<nav aria-label="Parent paths">` links + `Enter`       | Announces each route clearly: `"Go up to /deep/lost"`, `"Did you mean /patterns?"`                                            |
| **Red Thread Pull**      | Drag downward ≥ `90px` (or tap `"Pull red thread"` button) | `Tab` to `<button>` / range slider + `Enter` or `ArrowDown` to `100%` | `role="slider"` (`aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuetext="Thread pulled; doll unraveled into yarn pile"`) |
| **Craft Scissors Cut**   | Click/tap `"Snip thread"` once unraveled                   | `Tab` + `Enter`                                                       | `<button disabled={!unraveled}>Snip thread with craft scissors to open door home</button>`                                    |
| **Language Switcher**    | Click `EN` / `HI` / `ES`                                   | `Tab` + `Enter`                                                       | `role="group" aria-label="Language"`, active button has `aria-pressed="true"`, updates `<html lang>`                          |
| **Secret Appendix**      | —                                                          | Type `404` or `bind` outside inputs                                   | Announces unlocked row in `aria-live="polite"`                                                                                |

---

## 5. Audio Design (Zero-Dependency Web Audio + `speechSynthesis`)

- **Default State:** **MUTED (`muted = true`)**. Zero `AudioContext` created until user explicitly activates the Crow toggle (prevents browser autoplay errors and respects user calm).
- **Ambient Bed (`src/lib/audio-engine.ts`):**
  1. **Wool-Room Hum:** Two detuned oscillators (`55Hz` sine + `110Hz` triangle at `gain: 0.04`) routed through a `BiquadFilterNode` (`lowpass`, `180Hz`).
  2. **Tape Hiss:** 2-second looped `AudioBuffer` filled with white noise, routed through `bandpass` (`1200Hz`, `Q: 0.7`, `gain: 0.018`) for vintage cassette warmth.
- **Crow Caw Cue:** Synthesized on row reveal / toggle-on: sawtooth oscillator sweeping `660Hz → 290Hz` over `220ms` through a `bandpass` (`950Hz`, `Q: 2.5`) with quick amplitude decay—distinctively raspy, never shrill (`gain ≤ 0.12`).
- **Narrator Voice (`speechSynthesis`):** Selects available voice matching active language (`en`, `hi`, `es`), locks `pitch: 0.65`, `rate: 0.82`, `volume: 0.85`. Cancels queued utterances on new row reveal or mute click.
- **Hard Fallback:** If `speechSynthesis` is unsupported or muted, full narration text remains rendered in the visible Crow Transcript bar and `aria-live="polite"` region.

---

## 6. Copywriting Bible

### Voice Rules

1. **Dry crochet shorthand first, uncanny observation second:** Always open a row with valid stitch notation (`ch`, `sc`, `inc`, `dec`, `sl st`, `FO`).
2. **Calm, clinical second-person:** Never scream (`NO!` or `!!!`). State impossible facts flatly (_"The eye blinks. Continue in pattern."_).
3. **Strict Anti-Gore Rule:** Refer only to yarn, felt, stuffing, buttons, wooden needles, and blunt craft scissors. Never blood, organs, knives, or violence.

### 30 Sample Pattern Rows (English)

1. `R1: Magic ring, 6 sc into the missing address. Pull tight until the room notices.`
2. `R2: inc in each st (12). The thread is warm, though nobody held it.`
3. `R3: sc in next 3, skip 1 page. Do not look at what fills the skipped stitch.`
4. `R4: ch 3, sc into the eye. The eye blinks. Do not count the stitches that are counting you.`
5. `R5: you were not in the pattern. Fasten off anyway.`
6. `R6: attach mismatched horn button with red X-stitch. Tighten until it faces the cursor.`
7. `R7: sc 4 across the felt tongue. It remembers the last word you typed.`
8. `R8: ch 5 along the left cheek. Pale yarn tears form without water.`
9. `R9: sl st into the margin. Something behind the wool shifts weight.`
10. `R10: dec 2 over the shoulder seam. The doll knows this URL is hollow.`
11. `R11: sc around the hollow collar; leave stuffing visible as coiled yarn only.`
12. `R12: ch 2, turn work clockwise. Every parent folder is shorter than the last.`
13. `R13: hdc 4 into segment "/{seg}". The spider has already measured your steps.`
14. `R14: skip 2 ch, join with sl st to the crow's perch. Listen only if you unmute.`
15. `R15: sc 6 in ash-dyed cotton. The house lights dim one gauge smaller.`
16. `R16: pick up dropped stitch from the archive; lay it back before it wakes.`
17. `R17: ch 1, count backward from 404. Stop when a stitch answers.`
18. `R18: attach brass button slightly crooked. Depth perception is optional here.`
19. `R19: sc 3 into the seam of "/{seg}". The thread hums at 55 hertz.`
20. `R20: work in back loops only. The front loops belong to the triangle.`
21. `R21: pull loose crimson tail 12 cm. Nothing inside the head is flesh—only coiled wool.`
22. `R22: snip neatly with rounded embroidery scissors. The stitched door parts toward Home.`
23. `R23 (Visit 2 Echo): ch 4, frog the memory of "{lastBrokenUrl}". You dropped this earlier.`
24. `R24 (Visit 2 Echo): sc 2 beside your previous footprints. The yarn still holds your warmth.`
25. `R25 (Visit 3 Stitch): sc 1 *you* into Row 25. Gauge check: you fit inside the loop.`
26. `R26 (Visit 3 Hidden): ch 0, invisible slip stitch. Count the visitor as part of the doll.`
27. `R27 (Visit 3 Hidden): bind off the third return; the pattern now begins where you stand.`
28. `R28 (Secret `404` Row): tr 3 behind the loose endpaper. Header X-Last-Row kept watch.`
29. `R29 (Secret `bind` Row): weave in all ends except one; leave it hanging for the next tab.`
30. `R30 (Door Row): FO. Leave long tail for sewing shut behind you.`

### Safe Localization Lines (`en` / `hi` / `es`)

| Key           | English (`en`)                                         | Hindi (`hi`)                                | Spanish (`es`)                                  |
| ------------- | ------------------------------------------------------ | ------------------------------------------- | ----------------------------------------------- |
| `plain_404`   | This page was never crocheted. The pattern skipped it. | यह पृष्ठ कभी बुना ही नहीं गया। पैटर्न इसे छोड़ गया। | Esta página nunca se tejió. El patrón la saltó. |
| `bind_home`   | Bind off → Home                                        | सिलाई बंद करें → होम                           | Rematar → Inicio                                |
| `pull_thread` | Pull the red thread to unravel the pattern             | पैटर्न उधेड़ने के लिए लाल धागा खींचें                | Tira del hilo rojo para deshacer el patrón      |
| `snip_door`   | Snip thread with craft scissors                        | क्राफ्ट कैंची से धागा काटें                        | Cortar hilo con tijeras de costura              |
| `crow_muted`  | Crow: Muted (Enable voice)                             | कौआ: मौन (आवाज़ चालू करें)                      | Cuervo: Silenciado (Activar voz)                |
| `spider_way`  | The spider spun links back up the thread:              | मकड़ी ने ऊपर जाने के धागे बुने हैं:                  | La araña tejió hilos de regreso:                |
| `row_sample`  | R4: ch 3, sc into the eye. The eye blinks.             | पंक्ति 4: 3 चेन, आँख में बुनाई। आँख झपकती है।        | V4: 3 cad, pb en el ojo. El ojo parpadea.       |

---

## 7. Reduced-Motion, No-JS & No-Sound Fallbacks

- **`@media (prefers-reduced-motion: reduce)`:**
  - All `@keyframes` (`breath`, `blink`, `caw-tilt`, `thread-jitter`) set to `animation: none !important`.
  - `TriangleEye` skips pointer/focus listener and locks pupil centered `(0, 0)`.
  - Pulling red thread snaps immediately from `doll-base` → `doll-unraveled` + `yarn-pile` without intermediate frame jitter.
- **Zero-JS / NoScript SSR Fallback:**
  - `src/app/not-found.tsx` runs on the server using `x-pathname`, rendering the complete seeded pattern rows, all doll `<img>` layers visible at once, plain-language 404 message, full spider parent links (`<a href>`), and `"Bind off → Home"` (`<a href="/">`). Everything remains 100% readable and navigable without JS.
- **No-Sound / Audio Blocked Fallback:**
  - Audio defaults to muted; crow transcript text is permanently visible below the spread and mirrored into `aria-live="polite"`.

---

## 8. Gore & Safety Checklist

- [ ] **No blood:** Any red color is visibly matte yarn (`#E05A47`) or craft felt (`tongue-felt.webp`), never wet/glossy liquid or splatter.
- [ ] **No exposed organs or brains:** Unraveling the doll's head reveals `yarn-pile.webp` (coiled matte yarn loops) inside `doll-unraveled.webp`, zero anatomy.
- [ ] **No knives or weapons:** Scissors (`scissors-open.webp`, `scissors-snip.webp`) are rounded/blunt embroidery craft scissors, never sharp blades or knives.
- [ ] **No hostile copy or trackers:** Zero jumpscares, zero modals/pop-ups, zero cookies/analytics; `localStorage` stays 100% client-side.

---

## 9. Three Screenshot-Worthy Moments

1. **Moment 1 — Two Distinct Broken URLs Side-by-Side (`/ghost` vs `/deep/lost/page`):**
   - `/ghost` renders `ash-crimson` 1-row doll with bone button eyes; `/deep/lost/page` renders `bone-indigo` 3-row doll with crooked horn buttons, felt tongue, yarn tears, and a 3-tier spider web of parent links.
2. **Moment 2 — The Unravel Finale (Zero-Gore Reveal):**
   - Visitor pulls the glowing red SVG thread; the 3D crocheted doll's head collapses into `yarn-pile.webp` of spilled wool loops while the blunt craft scissors hover ready over the stitched door.
3. **Moment 3 — Visit 3 Return + Terminal `curl -I` Proof:**
   - Split view showing the browser on Visit 3 (`"R25: sc 1 *you* into Row 25"` unlocked) alongside terminal output `HTTP/2 404` + `x-last-row: R3: fast off into the skipped stitch`.
