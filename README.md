# MyLure.Top

My top lure gear & tackle — reaching the top of lure fishing. Rebuilt on the **Eleventy** framework (the
Build Awesome project) and the lookbook card frame used by acebase.cc: a
masonry shelf, category filter, quick view with an image stepper, and
custom-reel inquiry cards. Everything runs through the Crisp
online chat — there is no cart and no list price.

The old MkDocs source is kept in `legacy-mkdocs/` for reference; nothing in
`src/` depends on it.

## Preview

```bat
cd /d C:\1Work\mylure.top
npm install
npm start              :: Eleventy dev server on http://localhost:8016/
```

Or build and serve the static output:

```bat
npm run build
cd _site
C:\1Work\penv\Scripts\python.exe -m http.server 8016 --bind 0.0.0.0
```

## Structure

```
src/
  _data/products.js      32 custom-reel cards + 26 fishing lines
  _data/preowned.js      Pre-owned lure gear listings (edit this array to add items)
  _data/preownedBrands.js  Brand pills derived from pre-owned listings
  _data/categories.js    Custom and Sourcing categories
  _data/site.json        brand, title, description, footer
  _includes/layouts/base.njk      header, nav, product modal, footer, scripts
  _includes/layouts/article.njk   about / order / FAQ / updates wrapper
  _includes/partials/product-card.njk
  _includes/partials/pre-owned-card.njk
  _includes/partials/filter-pills.njk
  index.njk              search + 58-card masonry
  category.njk           one static page per category
  pre-owned.njk          /pre-owned/ second-hand shelf (MyGear-style cards + brand pills)
  about.md, order.md, FAQ.md, updates.md
  assets/css             mylure.css (the shared frame)
  assets/js              mylure.js (filter + quick view + rotation), crisp.js
legacy-mkdocs/           the previous MkDocs site (source + build)
```

## What changed from the MkDocs version

- The MkDocs theme and its MyGear-derived masthead are gone; the site now uses
  the same header, masonry cards, category pills and quick-view modal as the
  acebase.cc Eleventy build.
- Products moved from hand-written cards in four Markdown pages to
  `src/_data/products.js`; the shelf and category pages are generated from it.
- The cart, WhatsApp checkout and on-page advisor were removed with the demo
  catalogue. Advice and orders run through the Crisp online chat (header
  button, product cards and prose links).
- Thirty-two custom-reel cards come from `D:\同步\路亚`: one card per caption,
  each rotating its photo set, with no price and an **Ask online** CTA.
- Twenty-six fishing-line cards (braid, fluorocarbon, monofilament, copolymer
  and leader line) are BFE best sellers at 20% off list; images are stored under
  `src/assets/lines/` and each card quotes on request.
- About, Order, FAQ and Updates are Markdown pages rendered through the article
  layout.
- `/pre-owned/` follows the MyGear pre-owned shelf: brand filter pills, tip,
  masonry cards with photo count / Sold / Reserved badges, quick-view gallery,
  and an inquiry CTA. Add listings to `src/_data/preowned.js` (schema in the
  file comments); brand pills are generated automatically.

## Deploy

`.github/workflows/deploy.yml` builds with Node 22 and publishes `_site` to
GitHub Pages with the `mylure.top` CNAME.
