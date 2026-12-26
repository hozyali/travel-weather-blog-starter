# Travel Blog Starter — with real climate cards

![WorldWeatherWeb](https://img.shields.io/badge/WorldWeatherWeb-climate%20data-0b3d66) ![License](https://img.shields.io/badge/license-see%20LICENSE-green) ![Destinations](https://img.shields.io/badge/destinations-158-blue)

> Free travel-weather tools and climate data from [WorldWeatherWeb](https://worldweatherweb.com) · [WordPress plugin](https://wordpress.org/plugins/worldweatherweb-climate-widget/) · [Widget picker](https://worldweatherweb.com/widget/)


**A plain HTML/CSS/JS travel blog template (no build step, no framework, no
dependencies) with month-by-month climate cards for 158 destinations** —
average highs and lows, rain days, sunshine and a 1–10 visit score for every
month, so each post can answer “when should I go?” with data.

Climate data comes from **[WorldWeatherWeb](https://worldweatherweb.com)**
(free climate guides). On WordPress? Use the official
**[WorldWeatherWeb Climate Widget plugin](https://wordpress.org/plugins/worldweatherweb-climate-widget/)**
instead, or preview destinations in the
[widget picker](https://worldweatherweb.com/widget/).

## Quick start

```bash
git clone <this-repo> my-travel-blog
cd my-travel-blog
python3 -m http.server 8000   # or: npx serve .
# open http://localhost:8000
```

That's it — there is nothing to install or compile. Opening `index.html`
directly from disk also works; climate cards then use the bundled offline
snapshot (see below).

## What's inside

```
index.html                  Home: hero, post grid, climate-card demos
about.html                  About page with data-source disclosure
posts/
  bali-in-august.html       Sample post (real figures: Aug 26.9°C, 7/10)
  kyoto-when-to-go.html     Sample post (Apr 3/10 vs May 5/10)
  lisbon-in-july.html       Sample post (Jul 10/10, Oct 7/10)
404.html  robots.txt  sitemap.xml  _headers  .nojekyll
assets/css/style.css        All styling; rebrand via the :root variables
assets/js/climate-cards.js  The climate-card component
data/climate-fallback.json  Dated offline snapshot (bali, kyoto, lisbon, paris)
test/site.test.mjs          Link/file/data tests (node --test)
DEPLOY.md                   GitHub Pages + Cloudflare Pages guides
```

Sample posts are labelled as samples — the stories are placeholders, but
every climate figure in them is a real WorldWeatherWeb normal.

## Adding a climate card to any page

```html
<div data-climate-card="bali"></div>
<div data-climate-card="kyoto" data-month="4"></div>  <!-- optional start month -->
<script src="assets/js/climate-cards.js" defer></script>
```

- `data-climate-card` — any of the 158 destination slugs (`bali`, `paris`,
  `california`, `japan`, …). Browse them at
  https://worldweatherweb.com/widget/
- The card renders a month picker (best month outlined), high/low, rain
  days, sunshine, a score bar, the month's verdict, a °C/°F toggle, and a
  credit link to the matching WorldWeatherWeb guide.
- **Data flow:** the card first fetches live public widget data from
  `https://worldweatherweb.com/widget-data/<slug>.json` (no API key, no
  cookies). If that fetch fails — offline, `file://`, blocked — it falls
  back to `data/climate-fallback.json`, a snapshot captured 2026-12-27 for
  the four sample destinations. The card footer says which source
  answered. To add offline support for another destination, copy its
  widget-data JSON into that file under `destinations`.
- Prefer the hosted embed? The home page also demonstrates the official
  widget (`https://worldweatherweb.com/widget.js`), the same one the
  [WordPress plugin](https://wordpress.org/plugins/worldweatherweb-climate-widget/)
  loads.

## Make it yours

1. Rename the blog: search/replace `SlowMiles` / `Slow<span>Miles</span>`.
2. Rebrand: edit the CSS variables at the top of `assets/css/style.css`.
3. Replace `example.com` with your domain in the canonical tags,
   `sitemap.xml` and `robots.txt` (each spot is marked `TODO`).
4. Rewrite the sample posts, or copy one as the template for new posts —
   then add the new post to the home-page grid and `sitemap.xml`.
5. Keep the climate-card credit link and the data attribution (below).

## Deploy

Free static hosting, no build command, output directory = repo root.
Step-by-step for **GitHub Pages** and **Cloudflare Pages** (including
custom domains and the project-subpath caveat) is in [DEPLOY.md](DEPLOY.md).

## Tests

```bash
npm test    # node --test test/*.test.mjs
```

Checks that every internal link/asset in the HTML resolves to a real file,
every page has a title + meta description, the fallback snapshot is
complete (4 destinations × 12 months) and matches the figures quoted in
the sample posts, and the card helpers convert units/escape HTML correctly.

## Data sources & attribution

Climate normals 2001–2020: **NASA POWER (MERRA-2)**; sunshine hours derived
from **Meteostat** — both CC BY 4.0 via
[WorldWeatherWeb](https://worldweatherweb.com). Scores and verdicts are
original WorldWeatherWeb derived work. Monthly planning averages,
**not a forecast**. Methodology: https://worldweatherweb.com/methodology/

## Licence

MIT — see [LICENSE](LICENSE). Runtime/snapshot climate data keeps its
CC BY 4.0 attribution (see above).