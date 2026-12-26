// Site tests: internal links/files resolve, pages carry basic SEO tags,
// the offline climate snapshot is complete and matches the sample posts,
// and the card helpers behave. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

function htmlFiles(dir = root) {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name === 'test') return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

test('every internal link and asset in the HTML resolves to a real file', () => {
  const missing = [];
  for (const file of htmlFiles()) {
    const html = readFileSync(file, 'utf8');
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|#|data:)/.test(target)) continue;
      const clean = target.split('#')[0].split('?')[0];
      if (!clean) continue;
      const resolved = clean.startsWith('/')
        ? join(root, clean.slice(1))
        : resolve(dirname(file), clean);
      if (!existsSync(resolved)) {
        missing.push(`${file.slice(root.length + 1)} -> ${target}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test('every page has a title, meta description (except 404) and stylesheet', () => {
  for (const file of htmlFiles()) {
    const html = readFileSync(file, 'utf8');
    assert.match(html, /<title>[^<]+<\/title>/, file);
    assert.match(html, /assets\/css\/style\.css/, file);
    if (!file.endsWith('404.html')) {
      assert.match(html, /<meta name="description" content="[^"]{40,}">/, file);
      assert.match(html, /worldweatherweb\.com/, `${file} must link WorldWeatherWeb`);
    }
  }
});

test('climate-card placeholders exist with known slugs', () => {
  const slugs = new Set();
  for (const file of htmlFiles()) {
    for (const m of readFileSync(file, 'utf8')
        .matchAll(/data-climate-card="([a-z0-9-]+)"/g)) slugs.add(m[1]);
  }
  assert.deepEqual([...slugs].sort(), ['bali', 'kyoto', 'lisbon', 'paris']);
});

test('offline snapshot: 4 destinations x 12 complete months', () => {
  const snapshot = JSON.parse(
    readFileSync(join(root, 'data/climate-fallback.json'), 'utf8'));
  assert.match(snapshot._about, /WorldWeatherWeb/);
  for (const slug of ['bali', 'kyoto', 'lisbon', 'paris']) {
    const d = snapshot.destinations[slug];
    assert.ok(d, slug);
    assert.equal(d.months.length, 12, slug);
    d.months.forEach((m, i) => {
      assert.equal(m.month, i + 1);
      for (const field of ['name', 'high', 'low', 'rain_days', 'rain_mm',
                           'sun_hours', 'humidity', 'score', 'verdict', 'url']) {
        assert.notEqual(m[field], undefined, `${slug} month ${i + 1} ${field}`);
      }
    });
  }
});

test('snapshot figures match the numbers quoted in the sample posts', () => {
  const { destinations } = JSON.parse(
    readFileSync(join(root, 'data/climate-fallback.json'), 'utf8'));
  const baliAug = destinations.bali.months[7];
  assert.deepEqual(
    [baliAug.high, baliAug.low, baliAug.rain_days, baliAug.rain_mm,
     baliAug.sun_hours, baliAug.score],
    [26.9, 21.3, 5.1, 23.8, 10.3, 7]);
  assert.equal(destinations.bali.best_month, 8);
  assert.equal(destinations.kyoto.months[4].score, 5);   // May, best month
  assert.equal(destinations.kyoto.best_month, 5);
  assert.equal(destinations.lisbon.months[6].score, 10); // July
  assert.equal(destinations.lisbon.months[9].score, 7);  // October
  assert.equal(destinations.paris.best_month, 7);
});

test('sitemap entries map to real files', () => {
  const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
  for (const m of sitemap.matchAll(/<loc>https:\/\/example\.com([^<]*)<\/loc>/g)) {
    const path = m[1] === '/' ? 'index.html' : m[1].slice(1);
    assert.ok(existsSync(join(root, path)), path);
  }
});

test('climate-card helpers: units, escaping, best month, guide URL', () => {
  const cards = require(join(root, 'assets/js/climate-cards.js'));
  assert.equal(cards.formatTemp(26.9, 'metric'), '27°C');
  assert.equal(cards.formatTemp(26.9, 'imperial'), '80°F');
  assert.equal(cards.formatTemp(null, 'metric'), '—');
  assert.equal(cards.formatRain(23.8, 'imperial'), '0.94 in');
  assert.equal(cards.formatRain(23.8, 'metric'), '24 mm');
  assert.equal(cards.escapeHtml('<a href="x">'), '&lt;a href=&quot;x&quot;&gt;');
  const data = { slug: 'bali', best_month: 8, months: [] };
  assert.equal(cards.bestMonthOf(data), 8);
  assert.equal(
    cards.monthGuideUrl(data, { name: 'August', url: '/weather/bali/august/' }),
    'https://worldweatherweb.com/weather/bali/august/');
});

test('required starter files are present', () => {
  for (const file of ['index.html', 'about.html', '404.html', 'robots.txt',
    'sitemap.xml', '_headers', '.nojekyll', 'README.md', 'DEPLOY.md',
    'LICENSE', 'assets/css/style.css', 'assets/js/climate-cards.js',
    'data/climate-fallback.json',
    'posts/bali-in-august.html', 'posts/kyoto-when-to-go.html',
    'posts/lisbon-in-july.html']) {
    assert.ok(existsSync(join(root, file)), file);
  }
  assert.match(readFileSync(join(root, 'LICENSE'), 'utf8'), /MIT License/);
  assert.match(readFileSync(join(root, 'DEPLOY.md'), 'utf8'), /GitHub Pages/);
  assert.match(readFileSync(join(root, 'DEPLOY.md'), 'utf8'), /Cloudflare Pages/);
});
