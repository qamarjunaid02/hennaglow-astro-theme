# HennaGlow — Astro + Tailwind CSS v4 Theme

Production-ready theme for the HennaGlow henna cone shop (Pakistan), built from
the `henna-site-v2` visual language: maroon `#6b1f2a` + gold `#c9a227` on cream
`#fff8f0`, Georgia serif headings, pill buttons, 18px-radius cards, dark footer.

This is the **second mockup** of the henna website — a separate Astro theme
alongside the Firebase-connected static site in `../henna-site-v2/`. It is a
self-contained theme: it does **not** connect to Firebase and has no backend;
the shop uses a client-side cart + checkout (localStorage), and payment is
confirmed by sending the Easypaisa screenshot on WhatsApp.

## What is inside

- **Framework:** Astro 5, fully static output, NO adapter (the Cloudflare
  adapter was removed — it emitted `dist/_worker.js`, which Wrangler refuses
  to upload as a static asset), `trailingSlash: "always"`.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), tokens in
  `theme/styles/global.css`, custom breakpoint `2xl = 1440px`.
- **Architecture:** `src/*` holds pages, content and config entry points;
  `theme/*` holds the reusable layouts, components, i18n utilities and
  JSON config. Imports use the `@theme/*` alias.
- **Content:** Astro content collection `blog` (glob loader over `src/blog`,
  MDX) with schema `title / description / image / date / author / category`.
- **i18n:** locales `en` (default, no prefix), `ur`, `ar` (RTL). Split
  translation JSON files (`common`, `ui`, `faq` per locale), English fallback,
  `localizeUrl` / `getLocaleFromParams` / `getLocaleStaticPaths` helpers in
  `theme/i18n/index.ts`, language switcher linking to localized homes.
- **SEO:** title, description, canonical, robots/googlebot, favicon,
  verification metas (from `theme/config/site.json` when set), full Open Graph
  + Twitter card, JSON-LD Organization + SiteNavigationElement on every page,
  conditional AboutPage/ContactPage, WebSite + FAQPage on home, Blog +
  ItemList on listings, Article + BreadcrumbList on posts.
- **Routes:** `/`, `/about-us/`, `/contact-us/`, `/terms/`, `/privacy/`,
  `/sitemap/`, `/404`, `/ur/`, `/ar/` (+ localized sub-pages), `/blog/`
  (paginated, 12/page), `/blog/<slug>/`, `/products/<slug>/` (+ localized),
  `/checkout/` (+ localized), `/robots.txt`, `/llms.txt`.
- **Shop:** 9 products in 3 types (Fresh / Bridal / Arabic Cones) in
  `theme/config/products.json`, each with sale price + `originalPrice`
  (SAVE % badge computed from the two). Home "Most Wanted Collection" is a
  2-column (mobile) grid with a filter-by-type + sort bar. **Client-side
  cart** (localStorage key `hennaglow-cart`): slide-in drawer with a 5:00
  reservation countdown, quantity controls, savings + subtotal, header count
  badge. **Checkout** (`/checkout/`, single page): contact, delivery,
  one Standard shipping method (Rs 300), Easypaisa payment only — **no COD
  anywhere** — and an order confirmation with a generated Order ID
  (`HG-XXXXXX`) plus the instruction to send the payment screenshot on
  WhatsApp. No backend: nothing is sent anywhere.
- **Product pages** (`/products/<slug>/`): price + SAVE %, description,
  quantity + Add to Cart, delivery timeline, a Videos section, type-wise
  reviews, related products, Product JSON-LD, canonical + meta.
- **Videos:** `theme/components/VideoEmbed.astro` supports a local mp4 file,
  a YouTube URL, or a TikTok URL, driven from the product's `videos` list.
  Arabic cones ship with one sample clip (`public/videos/arabic-flower.mp4`,
  AI-generated sample from the TikTok track); other products show a
  "Video coming soon" placeholder until real videos are added.
- **Reviews:** `theme/config/reviews.json` holds 6 **sample** reviews
  (2 per type, `"sample": true`, no "verified buyer" claim anywhere). Home
  shows them in an automatic slider (5s auto-advance, arrows + dots, pause
  on hover, filter by type); product pages show the reviews for their type.
  Replace the samples with real reviews before treating them as genuine.
- **Contact form:** Web3Forms-compatible async POST with sending / success /
  API-error / network-error states and a status element; access key from the
  `PUBLIC_WEB3FORMS_KEY` environment variable, direct email link as fallback.
- **Header:** sticky, desktop nav from `theme/config/navigation.json`, mobile
  menu with overlay behaviour (open/close button, icon swap, `aria-expanded` /
  `aria-hidden`, body scroll lock, closes on link click and on Escape).
- **Footer:** logo, localized description, nav from config, contact block,
  social icon block rendered only when URLs exist, language switcher, dynamic
  year copyright.

## Business facts baked in (from the v2 project)

- Brand **HennaGlow** is a dummy name — replace in `theme/config/site.json`.
- **Dummy prices (placeholders — replace with the real list):** 9 products
  in `theme/config/products.json` — Fresh Cones (Single Rs 150/200, Pack of 3
  Rs 400/500, Pack of 5 Rs 600/750), Bridal Cones (Single Rs 250/350, Pack of 3
  Rs 650/900, Pack of 5 Rs 1000/1400), Arabic Cones (Single Rs 200/250, Pack
  of 3 Rs 500/650, Pack of 5 Rs 800/1000). Each pair is sale / original
  price; the SAVE % badge is computed from them.
- Delivery Rs 300 flat, all over Pakistan, 3–5 working days.
- **Advance payment only** — no COD anywhere. Easypaisa 03462428142
  (Qamar Junaid). WhatsApp 03462428142.
- Reviews in `theme/config/reviews.json` are **samples** (`"sample": true`) —
  replace with real reviews; the site never claims they are verified buyers.

## Run

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run check    # astro check (types + content)
```

## Configure

- `theme/config/site.json` — site name, base URL, contact email, social
  links, webmaster verification values, payment + delivery details.
- `theme/config/navigation.json` — header/footer nav (label keys + hrefs).
- `theme/config/products.json` — shop products shown on the home page,
  product pages and checkout (sale price + `originalPrice` + `videos`).
- `theme/config/reviews.json` — sample reviews by cone type.
- `theme/lib/shop.ts` — product/review types + discount and lookup helpers.
- `.env` — `PUBLIC_WEB3FORMS_KEY=...` for the contact form (optional; the
  form falls back to the direct email link when unset).

## Deploy

The project uses the Cloudflare adapter and deploys as a Worker with static
assets: the connected Cloudflare project runs `npm run build` and then
`npx wrangler deploy`, which serves `dist/` from `wrangler.toml` (`[assets]`,
directory `./dist`). Live URL: https://hennaglow-astro-theme.2428142.workers.dev
(no `pages.dev` domain — the Cloudflare project is a Worker service, not a
Pages project; the dashboard will not save an empty Deploy command).
