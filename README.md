# Multi-Language Calculator (பல்மொழி கணிப்பான்)

A fast, mobile-friendly online calculator that displays and speaks results as **localized number words** across **57 selectable locales** — including a custom Tamil Indian numbering engine with proper sandhi rules.

**Live Demo:** [sjaveed25.github.io/Multi-Language-Calculator](https://sjaveed25.github.io/Multi-Language-Calculator/)

---

## Features

- **Basic Calculator:** Addition, subtraction, multiplication, division, negate (`±`), percentage (`%`), exact safe-integer arithmetic, decimal precision rounding (avoids `0.1 + 0.2` artifacts), 12-digit input limit, and friendly error messages.
- **Scientific Functions:** `sin`, `cos`, `tan` (degrees), `√x`, `x²`, `xʸ`, `log`, `ln`, `1/x`, `π`, `e`, and `n!`.
- **Unit Converter (12 Categories):** Length (including `nmi`), Mass, Temperature (`°C`, `°F`, `K`), Volume, Area (including Indian regional units like **Hectares**, **Ares**, and **Cents**), Time, Speed, Frequency, Pressure, Energy, Power, and Digital storage (SI & IEC).
- **Percentage Calculator:** Three quick calculators — *X% of Y*, *X is what % of Y*, and *percentage change* from one value to another.
- **57 Selectable Locales:**
  - Dedicated Tamil converter (`tamil-numbers.js`) using the Indian numbering system (`ஆயிரம்`, `லட்சம்`, `கோடி`), Tamil Unicode digits (`௦–௯`), decimals (`புள்ளி`), and negative values (`மறை`).
  - Offline [`n2words`](https://github.com/forzagreen/n2words) bundles for the remaining locales.
  - Localized interface labels, native digit guide (`0–9`), capitalized display & copied words for cased scripts, and automatic RTL layout for Arabic, Persian, Hebrew, and Urdu.
- **Offline Speech Synthesis:** Listen to results directly in the browser using bundled [`espeak-ng`](https://github.com/ianmarmour/espeak-ng.js) (WebAssembly + Web Worker with cached assets). No calculation text is sent to an external speech service.
- **History & Preferences:** Saves up to 30 recent calculations, theme (light/dark), language, and digit-hint preference in `localStorage`. Includes a collapsible history panel on both desktop and mobile.
- **Copy to Clipboard:** One-click copy for Basic, Scientific, Unit Converter, and Percentage results (with fallback support).
- **Accessibility & Keyboard Support:** Full keyboard input (`0–9`, `.`, `+`, `-`, `*`, `/`, `%`, `Enter`/`=`, `Backspace`, `Esc`/`Delete`), live-region announcements, and labeled controls.

---

## Running Locally

No build step is required. Serve the project directory with any static HTTP server (needed for Web Worker / WASM offline speech):

```bash
# Example using Python
python -m http.server 4173

# Or using Node (npx serve)
npx serve -l 4173
```

Then open `http://127.0.0.1:4173/` in your browser.

---

## Tests

The repository includes headed Playwright E2E test suites (`playwright-core`):

```bash
npm install
npm run test:headed
npm run test:focused
```

---

## Project Structure

```text
├── index.html               # Main calculator UI & semantic sections
├── styles.css               # Light/dark themes, responsive layout, RTL & typography
├── app.js                   # Calculator state, tools, i18n loader, history, copy & speech
├── tamil-numbers.js         # Tamil word, sandhi & Indian numbering formatter
├── ui-translations.js       # Localized UI strings & app names across supported locales
├── tts-worker.js            # Web Worker wrapper for cached eSpeak NG WASM synthesis
├── vendor/
│   ├── espeak-ng/           # Offline TTS engine & WASM binary
│   └── n2words/             # Offline number-to-words locale bundles (ESM & UMD)
├── tests/                   # Playwright E2E test suites
├── about.html               # About page
├── privacy-policy.html      # Privacy policy
├── contact.html             # Contact page
├── robots.txt / sitemap.xml # Search indexing metadata
└── THIRD_PARTY_NOTICES.md   # Third-party license notices
```

---

## Privacy

All calculations, settings, and speech synthesis run locally in your browser. No account is required and calculation inputs are not collected. See [`privacy-policy.html`](privacy-policy.html) for details.

---

## Third-Party Notices & Licenses

- **`espeak-ng` (1.0.2):** Licensed under **GPL-3.0-or-later** (`vendor/espeak-ng/LICENSE`).
- **`n2words` (6.5.0):** Licensed under the **MIT License** (`vendor/n2words/LICENSE`).

See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for full attribution details.

---

## Contact

Questions, bug reports, or language suggestions? Reach out via [`contact.html`](contact.html) or email [javeed.sardhar@gmail.com](mailto:javeed.sardhar@gmail.com).
