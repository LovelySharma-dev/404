# Station K-404 — The Last Transmission

> _Theme: The Last Transmission (Haunted) · haX.baby 404 Hackathon (Transmission 002)_

A missing URL is the last frequency of a station that went silent. Every arbitrary broken route returns a genuine **HTTP `404`** and opens a shortwave receiver tuned near a deterministically worn frequency mark (`88.0 – 108.0 MHz`)—letting the visitor recover fragments of the final broadcast, read the night operator's entry in red recording ink, and step straight back to a working carrier.

## Test Routes

- **Active Stations (`HTTP 200`):** `/`, `/schedule`, `/weather`, `/archive`, `/about`
- **Reference Lunar Frequency (`HTTP 404`):** `/weather/moon` (`96.8 MHz`)
- **Shallow & Nested Missing Routes (`HTTP 404`):** `/ghost`, `/deep/lost/page`
- **Typo Recovery (`HTTP 404` → suggests `/archive`):** `/archve`

## Run Locally

```bash
npm install
npm run dev
```

## Verify Production Build, 404 Status & Accessibility

```bash
npm run build
npx eslint .
npx prettier --check .
npx playwright test
```

Verify HTTP status and the `X-Last-Transmission` response header directly:

```bash
curl -I http://127.0.0.1:3000/weather/moon
curl -I http://127.0.0.1:3000/deep/lost/page
```

## Architecture & Accessibility

- **Real HTTP 404 + Zero-JS SSR:** `src/proxy.ts` forwards `x-pathname` and sets `X-Last-Transmission`; `src/app/not-found.tsx` dynamically renders each dead frequency on the server.
- **Interactive Hardware Receiver:** Recessed glass scale with a worn-smooth smudge at the target frequency, pointer/keyboard tuning slider, brushed rotary tuning knob, live `<canvas>` phosphor signal trace, and red `REC` jewel lock indicator.
- **Silent by Default Audio:** Web Audio static sweep + 58 Hz carrier hum + `speechSynthesis` starts muted with a visible power toggle and full `aria-live="polite"` transcript.
- **Side Quests:** `fastest-levenshtein` fuzzy recovery, muted-by-default audio, offline Service Worker (`public/sw.js`) returning `status: 404`, secret calibration screw / `404` / `tune` override, and English / Hindi / Spanish (`en` / `hi` / `es`) localization.
