# Deus – Nuxt 3 version

Original Bootstrap 5 HTML template, Nuxt 3 e convert kora. Markup/CSS/JS ekdom original-er moto.

    npm install
    npm run dev        # http://localhost:3000
    npm run generate   # static build

- `public/` – original css, js, img, fonts (unchanged)
- `pages/` – ekta .vue file = ekta page (`/`, `/<category-slug>`, `/collection/latest`, `/<category-slug>/<news-slug>`, `/video/<category-slug>/<video-slug>`) -- details: `pages/README.md`
- `data/sections.js` – menu, section pattern, ar koyta khobor dekhabe (5 / 10 / 6) shob ekhane
- `composables/useLegacyPage.js` – per-page title, body class, font/color css, jQuery scripts load + cleanup

## Bangla / English (notun)

- Puro website default Bangla. UI text (menu, button, label, footer) shob somoy Bangla.
- Header-e `বাং | EN` toggle: news (headline, excerpt, article body) Bangla <-> English switch kore. Choice browser-e save thake.
- `locales/bn.json` – shob Bangla translation (`ui` = always Bangla, `news` = toggle hoy, `attr` = placeholder/aria, `title` = page title).
- `plugins/i18n.client.js` – translation + toggle logic (page markup change kora hoyni).
- `public/css/bangla.css` – Bangla font fallback + toggle style.
- Notun news/text add korle: English text-ta `locales/bn.json`-er `news` (ba `ui`) e Bangla soho add korlei hobe.
