# Deploy guide — GitHub Pages & Cloudflare Pages

This starter is plain static files: **no build command, no dependencies,
output directory = the repository root.** Both hosts below are free for a
site like this. Climate cards fetch live data from
[worldweatherweb.com](https://worldweatherweb.com) at runtime, so nothing
about deployment changes the data. (WordPress instead? Use the
[WorldWeatherWeb Climate Widget plugin](https://wordpress.org/plugins/worldweatherweb-climate-widget/).)

Before deploying, replace `example.com` with your real domain in the
canonical tags, `sitemap.xml` and `robots.txt` (marked `TODO`), and rename
the blog from “SlowMiles”.

## Option A — GitHub Pages

1. Push this folder to a GitHub repository (e.g. `my-travel-blog`).
2. In the repo: **Settings → Pages**.
3. Under “Build and deployment”, choose **Deploy from a branch**, select
   your main branch and the **`/ (root)`** folder, then **Save**.
4. Wait a minute; your site appears at
   `https://<username>.github.io/<repo>/`.
5. The included `.nojekyll` file stops GitHub from running Jekyll over the
   plain HTML — keep it.

### Custom domain on GitHub Pages

1. **Settings → Pages → Custom domain**: enter your domain (e.g.
   `blog.example.com`) and save. GitHub creates a `CNAME` file in the repo.
2. At your DNS provider, point the subdomain with a `CNAME` record to
   `<username>.github.io` (for an apex domain, use the `A` records GitHub
   lists in its Pages documentation).
3. Back in **Settings → Pages**, tick **Enforce HTTPS** once the
   certificate is issued.

### Subpath caveat

Project sites live under `/<repo>/`, so root-absolute paths break. This
starter uses relative links everywhere **except `404.html`**, which must
use absolute paths because it is served at any depth. If you deploy to a
project subpath without a custom domain, edit `404.html` to prefix its two
paths with `/<repo>/` (e.g. `/my-travel-blog/assets/css/style.css`).
With a custom domain or a `<username>.github.io` repo, leave it as is.

## Option B — Cloudflare Pages

1. Push this folder to a GitHub (or GitLab) repository.
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages →
   Connect to Git**, and pick the repository.
3. Build settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (the repo root)
4. **Save and Deploy.** Your site appears at
   `https://<project>.pages.dev`.
5. The included `_headers` file sets cache lifetimes for `/assets/*` and
   `/data/*` plus basic security headers; Cloudflare Pages picks it up
   automatically. (GitHub Pages ignores it.)

### Custom domain on Cloudflare Pages

1. In the Pages project: **Custom domains → Set up a custom domain**.
2. If the domain's DNS is already on Cloudflare, the record is created for
   you; otherwise add the `CNAME` record Cloudflare shows at your DNS
   provider.
3. HTTPS is provisioned automatically.

### No-Git alternative

Cloudflare Pages also accepts a direct upload: zip this folder (or drag it
into **Workers & Pages → Create → Pages → Upload assets**). You lose
auto-deploys on push, but nothing else changes.

## After deploying — checklist

- [ ] Home page, all three sample posts and the About page load.
- [ ] Climate cards render and the month picker / °C–°F toggle work
      (footer should say “Live widget data” when online).
- [ ] `404.html` shows for a made-up URL, with styling.
- [ ] Canonical tags, `sitemap.xml` and `robots.txt` use your real domain.
- [ ] Submit `sitemap.xml` in Google Search Console (optional).
- [ ] Credit links to worldweatherweb.com are intact on climate cards.
