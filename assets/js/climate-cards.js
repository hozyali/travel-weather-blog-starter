/* Climate cards for the Travel Blog Starter.
 *
 * Usage in any page:
 *   <div data-climate-card="bali"></div>
 *   <div data-climate-card="kyoto" data-month="4"></div>   (start month, optional)
 *   <script src="assets/js/climate-cards.js" defer></script>
 *
 * Data flow (real data, no API key):
 *   1. Live: https://worldweatherweb.com/widget-data/<slug>.json
 *      (the public data behind the free WorldWeatherWeb climate widget,
 *       158 destinations — browse them at https://worldweatherweb.com/widget/)
 *   2. Offline fallback: data/climate-fallback.json in this repo, a dated
 *      snapshot for the sample destinations (bali, kyoto, lisbon, paris),
 *      so cards still render from file:// or if the live fetch fails.
 *      The card footer says which source answered.
 *
 * Climate normals 2001-2020: NASA POWER (MERRA-2) and Meteostat via
 * WorldWeatherWeb, CC BY 4.0. Monthly planning averages, not a forecast.
 * Keep the credit link in the card footer when you republish figures.
 */
(function () {
  'use strict';

  var LIVE_BASE = 'https://worldweatherweb.com/widget-data/';
  var GUIDE_BASE = 'https://worldweatherweb.com';

  function scriptRoot() {
    var script = typeof document !== 'undefined' && document.currentScript;
    if (script && script.src) {
      // .../assets/js/climate-cards.js -> site root
      return script.src.replace(/assets\/js\/climate-cards\.js.*$/, '');
    }
    return '';
  }

  function escapeHtml(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatTemp(celsius, units) {
    if (celsius == null) return '—';
    var value = units === 'imperial' ? celsius * 9 / 5 + 32 : celsius;
    return Math.round(value) + (units === 'imperial' ? '°F' : '°C');
  }

  function formatRain(mm, units) {
    if (mm == null) return '—';
    return units === 'imperial'
      ? (Math.round(mm / 25.4 * 100) / 100) + ' in'
      : Math.round(mm) + ' mm';
  }

  function bestMonthOf(data) {
    if (data.best_month >= 1 && data.best_month <= 12) return data.best_month;
    var best = 1;
    data.months.forEach(function (m) {
      if ((m.score || 0) > (data.months[best - 1].score || 0)) best = m.month;
    });
    return best;
  }

  function monthGuideUrl(data, month) {
    var url = month && month.url;
    if (url) return url.indexOf('http') === 0 ? url : GUIDE_BASE + url;
    return GUIDE_BASE + '/weather/' + data.slug + '/' +
      month.name.toLowerCase() + '/';
  }

  function fetchJson(url) {
    return fetch(url).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status + ' for ' + url);
      return response.json();
    });
  }

  var fallbackPromise = null;
  function loadFallback(slug) {
    if (!fallbackPromise) {
      fallbackPromise = fetchJson(scriptRoot() + 'data/climate-fallback.json');
    }
    return fallbackPromise.then(function (snapshot) {
      var data = snapshot.destinations && snapshot.destinations[slug];
      if (!data) throw new Error('No fallback data for "' + slug + '"');
      return { data: data, source: 'snapshot' };
    });
  }

  function loadDestination(slug) {
    return fetchJson(LIVE_BASE + encodeURIComponent(slug) + '.json')
      .then(function (data) { return { data: data, source: 'live' }; })
      .catch(function () { return loadFallback(slug); });
  }

  function renderCard(host, result, startMonth) {
    var data = result.data;
    var best = bestMonthOf(data);
    var current = startMonth >= 1 && startMonth <= 12 ? startMonth : best;
    var units = 'metric';

    host.classList.add('climate-card');
    host.setAttribute('aria-label',
      'Climate by month for ' + data.name + ', data by WorldWeatherWeb');

    function draw() {
      var month = data.months[current - 1];
      var buttons = data.months.map(function (m) {
        return '<button type="button" data-month="' + m.month + '"' +
          (m.month === best ? ' class="cc-best" title="Best month"' : '') +
          ' aria-pressed="' + (m.month === current) + '">' +
          escapeHtml(m.name.slice(0, 3)) + '</button>';
      }).join('');
      host.innerHTML =
        '<div class="cc-eyebrow">Best time to visit · score ' +
          escapeHtml(month.score) + '/10 in ' + escapeHtml(month.name) + '</div>' +
        '<div class="cc-title">' + escapeHtml(data.name) +
          (data.country ? ', <span>' + escapeHtml(data.country) + '</span>' : '') +
          '</div>' +
        '<p class="cc-verdict">' + escapeHtml(month.verdict) + '</p>' +
        '<div class="cc-months" role="group" aria-label="Choose month">' +
          buttons + '</div>' +
        '<div class="cc-stats">' +
          stat(formatTemp(month.high, units), 'Avg high') +
          stat(formatTemp(month.low, units), 'Avg low') +
          stat(month.rain_days == null ? '—' : Math.round(month.rain_days),
               'Rain days') +
          stat(month.sun_hours == null ? '—' : month.sun_hours + 'h',
               'Sun / day') +
        '</div>' +
        '<div class="cc-scorebar" aria-hidden="true"><i style="width:' +
          Math.max(0, Math.min(100, (month.score || 0) * 10)) + '%"></i></div>' +
        '<div class="cc-foot">' +
          '<span>Rain ' + escapeHtml(formatRain(month.rain_mm, units)) +
            ' · Humidity ' + escapeHtml(month.humidity) + '% · ' +
            (result.source === 'live' ? 'Live widget data' : 'Offline snapshot') +
          '</span>' +
          '<button type="button" class="cc-units" aria-label="Toggle units">' +
            (units === 'metric' ? '°C → °F' : '°F → °C') + '</button>' +
          '<a href="' + escapeHtml(monthGuideUrl(data, month)) + '">' +
            'Data: WorldWeatherWeb — ' + escapeHtml(data.name) + ' in ' +
            escapeHtml(month.name) + '</a>' +
        '</div>';

      host.querySelectorAll('.cc-months button').forEach(function (button) {
        button.addEventListener('click', function () {
          current = Number(button.getAttribute('data-month'));
          draw();
        });
      });
      host.querySelector('.cc-units').addEventListener('click', function () {
        units = units === 'metric' ? 'imperial' : 'metric';
        draw();
      });
    }

    function stat(value, label) {
      return '<div class="cc-stat"><div class="cc-v">' + escapeHtml(value) +
        '</div><div class="cc-k">' + escapeHtml(label) + '</div></div>';
    }

    draw();
  }

  function init() {
    document.querySelectorAll('[data-climate-card]').forEach(function (host) {
      var slug = (host.getAttribute('data-climate-card') || '').trim().toLowerCase();
      var startMonth = Number(host.getAttribute('data-month')) || null;
      if (!slug) return;
      host.classList.add('climate-card');
      host.innerHTML = '<p class="cc-loading">Loading climate data for ' +
        escapeHtml(slug) + '…</p>';
      loadDestination(slug)
        .then(function (result) { renderCard(host, result, startMonth); })
        .catch(function () {
          host.innerHTML = '<p class="cc-error">Climate data for ' +
            escapeHtml(slug) + ' could not be loaded. See the full guide at ' +
            '<a href="' + GUIDE_BASE + '/best-time-to-visit/' +
            encodeURIComponent(slug) + '/">worldweatherweb.com</a>.</p>';
        });
    });
  }

  // Pure helpers, exported for the Node tests; ignored in the browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { escapeHtml, formatTemp, formatRain, bestMonthOf,
                       monthGuideUrl };
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
