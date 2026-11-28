// NORDATLAS entrypoint: hash router, masthead/search/currency shell, first-paint Overview, and lazy view loaders.

import {
  ELECTRICITY_MIX_2025,
  HEADLINE_KPIS,
  NOK_PER_USD_2025,
  PULSE_PRESETS,
  PULSE_YEARS,
  QUICK_SEARCH_INDEX,
  STRUCTURAL_SNAPSHOT,
} from './data/overview.js';

const appState = {
  currency: 'NOK',
  pulsePreset: 'inflation_rates',
  pulseYearIdx: 9,
  searchQuery: '',
};

const NAV_ITEMS = [
  { route: '#/', key: 'overview', label: 'Overview' },
  { route: '#/explorer', key: 'explorer', label: 'Explorer' },
  { route: '#/regions', key: 'regions', label: 'Regions' },
  { route: '#/tables', key: 'tables', label: 'Tables & Releases' },
];

export function loadRouteModule(routeKey) {
  if (routeKey === 'explorer') return import('./views/explorer.js');
  if (routeKey === 'regions') return import('./views/regions.js');
  if (routeKey === 'tables') return import('./views/tables.js');
  return null;
}

export function parseRoute(hashStr) {
  const clean = (hashStr || '#/').replace(/^#/, '') || '/';
  const [rawPath, rawQuery = ''] = clean.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const query = {};
  if (rawQuery) {
    for (const pair of rawQuery.split('&')) {
      const [k, v = ''] = pair.split('=');
      if (k) query[decodeURIComponent(k)] = decodeURIComponent(v);
    }
  }
  const routeKey = path === '/explorer' ? 'explorer'
    : path === '/regions' ? 'regions'
    : path === '/tables' ? 'tables'
    : 'overview';
  return { routeKey, query };
}

function formatBillions(nokBn, currency) {
  if (currency === 'USD') {
    const usdBn = nokBn / NOK_PER_USD_2025;
    return usdBn >= 1000 ? `$${(usdBn / 1000).toFixed(2)} tn` : `$${usdBn.toFixed(1)} bn`;
  }
  return nokBn >= 10000 ? `NOK ${(nokBn / 1000).toFixed(2)} tn` : `NOK ${nokBn.toLocaleString('en-US')} bn`;
}

function formatMonthlyWage(nok, currency) {
  if (currency === 'USD') return `$${Math.round(nok / NOK_PER_USD_2025).toLocaleString('en-US')}`;
  return `NOK ${nok.toLocaleString('en-US')}`;
}

function renderSparkline(values, color) {
  const w = 88;
  const h = 24;
  const p = 2;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const pts = values.map((v, i) => [
    Number((p + (i / (values.length - 1)) * (w - p * 2)).toFixed(1)),
    Number((h - p - ((v - lo) / span) * (h - p * 2)).toFixed(1)),
  ]);
  const poly = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const last = pts[pts.length - 1];
  return '<svg class="sparkline-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">'
    + '<polygon points="' + p + ',' + (h - p) + ' ' + poly + ' ' + (w - p) + ',' + (h - p) + '" fill="' + color + '" fill-opacity="0.12"></polygon>'
    + '<polyline points="' + poly + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></polyline>'
    + '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="2.5" fill="' + color + '"></circle></svg>';
}

function renderPulseChartSvg(preset, selIdx) {
  const w = 640;
  const h = 192;
  const dual = Boolean(preset.dualScale);
  const padL = 44;
  const padR = dual ? 48 : 58;
  const padT = 16;
  const padB = 26;
  const pw = w - padL - padR;
  const ph = h - padT - padB;
  const pV = preset.primary.values;
  const sV = preset.secondary.values;

  const boundsOf = (arr) => {
    const lo = Math.min(...arr);
    const hi = Math.max(...arr);
    const m = (hi - lo || 1) * 0.14;
    return { min: lo >= 0 ? Math.max(0, lo - m) : lo - m, max: hi + m };
  };
  const pb = dual ? boundsOf(pV) : boundsOf([...pV, ...sV]);
  const sb = dual ? boundsOf(sV) : pb;
  const xAt = (i) => padL + (i / (PULSE_YEARS.length - 1)) * pw;
  const yAt = (v, b) => padT + ph - ((v - b.min) / (b.max - b.min)) * ph;

  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const frac = g / 4;
    const y = (padT + ph - frac * ph).toFixed(1);
    const lv = (pb.min + frac * (pb.max - pb.min)).toFixed(dual ? 0 : 1);
    grid += '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="#E6E1D6"></line>';
    grid += '<text x="' + (padL - 7) + '" y="' + (Number(y) + 3.5).toFixed(1) + '" text-anchor="end" class="svg-axis-label">' + lv + '%</text>';
    if (dual) {
      const rv = (sb.min + frac * (sb.max - sb.min)).toFixed(0);
      grid += '<text x="' + (w - padR + 7) + '" y="' + (Number(y) + 3.5).toFixed(1) + '" text-anchor="start" class="svg-axis-label" fill="' + preset.secondary.color + '">' + rv + 'Mt</text>';
    }
  }
  if (pb.min < 0 && pb.max > 0) {
    const zy = yAt(0, pb).toFixed(1);
    grid += '<line x1="' + padL + '" y1="' + zy + '" x2="' + (w - padR) + '" y2="' + zy + '" stroke="#8F9BA8" stroke-dasharray="3 3"></line>';
  }

  const pPts = pV.map((v, i) => [xAt(i), yAt(v, pb)]);
  const sPts = sV.map((v, i) => [xAt(i), yAt(v, sb)]);
  const pLine = pPts.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
  const sLine = sPts.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
  const baseY = (pb.min < 0 && pb.max > 0 ? yAt(0, pb) : padT + ph).toFixed(1);
  const pArea = pPts[0][0].toFixed(1) + ',' + baseY + ' ' + pLine + ' ' + pPts[pPts.length - 1][0].toFixed(1) + ',' + baseY;
  const sx = xAt(selIdx).toFixed(1);

  let endLbl = '';
  if (!dual) {
    let py = pPts[pPts.length - 1][1];
    let sy = sPts[sPts.length - 1][1];
    if (Math.abs(py - sy) < 16) {
      if (py <= sy) { py -= 8; sy += 8; } else { py += 8; sy -= 8; }
    }
    const ex = (pPts[pPts.length - 1][0] + 6).toFixed(1);
    const sDec = preset.id === 'inflation_rates' ? 2 : 1;
    endLbl = '<text x="' + ex + '" y="' + (py + 3.5).toFixed(1) + '" class="svg-end-label" fill="' + preset.primary.color + '">' + pV[pV.length - 1].toFixed(1) + '%</text>'
      + '<text x="' + ex + '" y="' + (sy + 3.5).toFixed(1) + '" class="svg-end-label" fill="' + preset.secondary.color + '">' + sV[sV.length - 1].toFixed(sDec) + '%</text>';
  }

  const colW = (pw / PULSE_YEARS.length).toFixed(1);
  let dots = '';
  PULSE_YEARS.forEach((yr, i) => {
    const isSel = i === selIdx;
    const x = xAt(i);
    if (i % 2 === 0 || i === PULSE_YEARS.length - 1) {
      dots += '<text x="' + x.toFixed(1) + '" y="' + (h - 7) + '" text-anchor="middle" class="svg-axis-label' + (isSel ? ' is-active' : '') + '">' + yr + '</text>';
    }
    dots += '<circle cx="' + pPts[i][0].toFixed(1) + '" cy="' + pPts[i][1].toFixed(1) + '" r="' + (isSel ? 4.6 : 2.8) + '" fill="' + (isSel ? '#FFF' : preset.primary.color) + '" stroke="' + preset.primary.color + '" stroke-width="' + (isSel ? 2.4 : 1) + '" data-pulse-idx="' + i + '" class="chart-hit-dot"></circle>';
    dots += '<circle cx="' + sPts[i][0].toFixed(1) + '" cy="' + sPts[i][1].toFixed(1) + '" r="' + (isSel ? 4.2 : 2.6) + '" fill="' + (isSel ? '#FFF' : preset.secondary.color) + '" stroke="' + preset.secondary.color + '" stroke-width="' + (isSel ? 2.2 : 1) + '" data-pulse-idx="' + i + '" class="chart-hit-dot"></circle>';
    dots += '<rect x="' + (x - Number(colW) / 2).toFixed(1) + '" y="' + padT + '" width="' + colW + '" height="' + ph + '" fill="transparent" data-pulse-idx="' + i + '" class="chart-hit-zone"><title>' + yr + '</title></rect>';
  });

  return '<svg class="main-chart-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + preset.title + '">'
    + grid
    + '<line x1="' + sx + '" y1="' + padT + '" x2="' + sx + '" y2="' + (padT + ph) + '" stroke="#0F1E2E" stroke-opacity="0.24" stroke-dasharray="3 3"></line>'
    + '<polygon points="' + pArea + '" fill="' + preset.primary.color + '" fill-opacity="0.10"></polygon>'
    + '<polyline points="' + pLine + '" fill="none" stroke="' + preset.primary.color + '" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"></polyline>'
    + '<polyline points="' + sLine + '" fill="none" stroke="' + preset.secondary.color + '" stroke-width="2.3" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round"></polyline>'
    + dots + endLbl + '</svg>';
}

function renderMixBarSvg() {
  const w = 400;
  const h = 20;
  let x = 0;
  let rects = '';
  for (const seg of ELECTRICITY_MIX_2025.segments) {
    const sw = Math.max(4, (seg.share / 100) * w);
    rects += '<rect x="' + x.toFixed(1) + '" y="1" width="' + sw.toFixed(1) + '" height="18" fill="' + seg.color + '"><title>' + seg.label + ': ' + seg.twh + ' TWh (' + seg.share + '%)</title></rect>';
    x += sw;
  }
  return '<svg class="mix-bar-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="2025 Norway electricity mix">'
    + '<clipPath id="ov-mix"><rect x="0" y="1" width="' + w + '" height="18" rx="4"></rect></clipPath>'
    + '<g clip-path="url(#ov-mix)">' + rects + '</g></svg>';
}

function renderNavHtml(activeKey) {
  return NAV_ITEMS.map((item) => {
    const act = item.key === activeKey;
    return '<a class="nav-link' + (act ? ' is-active' : '') + '" href="' + item.route + '"' + (act ? ' aria-current="page"' : '') + '>' + item.label + '</a>';
  }).join('');
}

function renderKpiCardHtml(k) {
  return '<a class="kpi-card" href="#/explorer?id=' + k.id + '">'
    + '<div class="kpi-top"><span class="kpi-domain">' + k.domain + '</span><span class="delta-pill tone-' + k.tone + ' num">' + k.deltaText + '</span></div>'
    + '<div class="kpi-mid"><div><div class="kpi-label">' + k.label + '</div><div class="kpi-value num">' + k.valueText + '</div></div>'
    + renderSparkline(k.spark, k.color) + '</div>'
    + '<div class="kpi-source">' + k.source + '</div></a>';
}

export function renderMasthead(activeKey) {
  const header = document.getElementById('site-header');
  const qSafe = appState.searchQuery.replaceAll('"', '&quot;');
  const nokAct = appState.currency === 'NOK' ? ' is-active' : '';
  const usdAct = appState.currency === 'USD' ? ' is-active' : '';

  header.innerHTML = '<div class="masthead-accent"></div><div class="masthead-inner">'
    + '<a class="brand-lockup" href="#/" aria-label="NORDATLAS Overview">'
    + '<svg class="brand-mark" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">'
    + '<rect width="32" height="32" rx="6" fill="#1B4F8A"></rect>'
    + '<path d="M7 23V15h4v8H7zm7 0V11h4v12h-4zm7 0V7h4v16h-4z" fill="#F7F5F0"></path>'
    + '<rect x="21" y="7" width="4" height="4" fill="#C85A28"></rect></svg>'
    + '<span class="brand-text"><strong>NORDATLAS</strong><small>Norway National Statistics · Open Data Ledger</small></span></a>'
    + '<nav class="main-nav" aria-label="Primary statistics sections">' + renderNavHtml(activeKey) + '</nav>'
    + '<div class="masthead-tools">'
    + '<div class="search-wrap"><input id="global-search" type="search" placeholder="Find indicator or county..." value="' + qSafe + '" aria-label="Search Norwegian statistics"><div id="search-results" class="search-dropdown" hidden></div></div>'
    + '<div class="currency-toggle" role="group" aria-label="Display currency">'
    + '<button type="button" class="curr-btn' + nokAct + '" data-curr="NOK">NOK</button>'
    + '<button type="button" class="curr-btn' + usdAct + '" data-curr="USD">USD</button>'
    + '</div></div></div>';

  header.querySelectorAll('[data-curr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (appState.currency !== btn.dataset.curr) {
        appState.currency = btn.dataset.curr;
        renderCurrentRoute();
      }
    });
  });

  const input = header.querySelector('#global-search');
  const dropdown = header.querySelector('#search-results');
  const updateDropdown = () => {
    const q = input.value.trim().toLowerCase();
    appState.searchQuery = input.value;
    if (!q) {
      dropdown.hidden = true;
      dropdown.innerHTML = '';
      return;
    }
    const matches = QUICK_SEARCH_INDEX.filter(
      (item) => item.label.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q),
    ).slice(0, 6);
    if (!matches.length) {
      dropdown.innerHTML = '<div class="search-empty">No matching indicator or county</div>';
      dropdown.hidden = false;
      return;
    }
    dropdown.innerHTML = matches
      .map((m) => '<a class="search-hit" href="' + m.route + '"><span>' + m.label + '</span><em>' + m.tag + '</em></a>')
      .join('');
    dropdown.hidden = false;
  };

  input.addEventListener('input', updateDropdown);
  input.addEventListener('focus', updateDropdown);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = dropdown.querySelector('a.search-hit');
      if (first) {
        location.hash = first.getAttribute('href');
        dropdown.hidden = true;
        input.blur();
      }
    } else if (e.key === 'Escape') {
      dropdown.hidden = true;
    }
  });
  dropdown.addEventListener('click', () => {
    dropdown.hidden = true;
    appState.searchQuery = '';
  });
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) dropdown.hidden = true;
  }, { once: true });
}

export function renderOverviewView(container) {
  const preset = PULSE_PRESETS[appState.pulsePreset] || PULSE_PRESETS.inflation_rates;
  const yr = PULSE_YEARS[appState.pulseYearIdx];
  const pVal = preset.primary.values[appState.pulseYearIdx];
  const sVal = preset.secondary.values[appState.pulseYearIdx];
  const pFmt = pVal.toFixed(1) + '%';
  const sFmt = preset.dualScale
    ? sVal.toFixed(1) + ' Mt'
    : sVal.toFixed(preset.id === 'inflation_rates' ? 2 : 1) + '%';

  const { gpfg, earnings, nominalGdp } = STRUCTURAL_SNAPSHOT;
  const kpiCards = HEADLINE_KPIS.map(renderKpiCardHtml).join('');
  const presetTabs = Object.values(PULSE_PRESETS).map((p) => {
    const act = p.id === preset.id;
    return '<button type="button" role="tab" aria-selected="' + act + '" class="seg-btn' + (act ? ' is-active' : '') + '" data-preset="' + p.id + '">' + p.tabLabel + '</button>';
  }).join('');
  const mixLegend = ELECTRICITY_MIX_2025.segments
    .map((s) => '<span><i style="background:' + s.color + '"></i>' + s.label + ' <strong class="num">' + s.share + '%</strong></span>')
    .join('');

  container.innerHTML = '<section class="hero-strip">'
    + '<div class="hero-copy"><p class="eyebrow">Kingdom of Norway · Verified National Accounts &amp; Register Ledger · 2016–2026</p>'
    + '<h1 class="hero-title">Key Indicators for Norway</h1></div>'
    + '<div class="domain-links" aria-label="Jump to domain">'
    + '<a class="chip-link" href="#/explorer?domain=Macro">Macro</a>'
    + '<a class="chip-link" href="#/explorer?domain=Prices%20%26%20Rates">Prices &amp; Rates</a>'
    + '<a class="chip-link" href="#/explorer?domain=Labour">Labour</a>'
    + '<a class="chip-link" href="#/explorer?domain=Energy%20%26%20Climate">Energy &amp; Climate</a>'
    + '<a class="chip-link is-accent" href="#/regions">15 Counties →</a></div></section>'
    + '<section class="kpi-grid" aria-label="Headline national statistics">' + kpiCards + '</section>'
    + '<section class="overview-lower">'
    + '<article class="panel-card pulse-card">'
    + '<div class="panel-head"><div><h2 class="panel-title">' + preset.title + '</h2>'
    + '<p class="panel-sub">Click a preset or year point to inspect · Source: ' + preset.source + '</p></div>'
    + '<a class="text-action" href="#/explorer?id=' + preset.primaryId + '&compare=' + preset.compareId + '">Analyze in Explorer →</a></div>'
    + '<div class="pulse-toolbar"><div class="seg-group" role="tablist" aria-label="Macroeconomic pulse presets">' + presetTabs + '</div>'
    + '<div class="pulse-readout num"><span class="yr-tag">' + yr + '</span>'
    + '<span><i style="background:' + preset.primary.color + '"></i>' + preset.primary.label + ': <strong>' + pFmt + '</strong></span>'
    + '<span><i style="background:' + preset.secondary.color + '"></i>' + preset.secondary.label + ': <strong>' + sFmt + '</strong></span></div></div>'
    + '<div class="chart-frame">' + renderPulseChartSvg(preset, appState.pulseYearIdx) + '</div></article>'
    + '<aside class="structural-col">'
    + '<article class="panel-card mix-card">'
    + '<div class="panel-head compact"><div><p class="eyebrow">Electricity Generation · 2025</p>'
    + '<h2 class="panel-title num">' + ELECTRICITY_MIX_2025.totalTwh + ' TWh <span class="badge-green">' + ELECTRICITY_MIX_2025.renewableShare + '</span></h2></div>'
    + '<span class="muted-small num">' + ELECTRICITY_MIX_2025.yoyPct + '</span></div>'
    + renderMixBarSvg()
    + '<div class="mix-legend">' + mixLegend + '</div>'
    + '<p class="card-source">Source: ' + ELECTRICITY_MIX_2025.source + '</p></article>'
    + '<article class="panel-card ledger-card">'
    + '<div class="panel-head compact"><div><p class="eyebrow">Sovereign Wealth, Earnings &amp; Output (' + appState.currency + ')</p>'
    + '<h2 class="panel-title">National Balance Highlights</h2></div>'
    + '<span class="muted-small">1 USD = ' + NOK_PER_USD_2025 + ' NOK</span></div>'
    + '<dl class="balance-rows">'
    + '<div class="balance-row"><dt>' + gpfg.label + '<small>' + gpfg.returnText + ' · ' + gpfg.source + '</small></dt><dd class="num">' + formatBillions(gpfg.nokBn, appState.currency) + '</dd></div>'
    + '<div class="balance-row"><dt>' + earnings.label + '<small>Median ' + formatMonthlyWage(earnings.medianNokMonthly, appState.currency) + ' · ' + earnings.changeText + ' · ' + earnings.source + '</small></dt><dd class="num">' + formatMonthlyWage(earnings.nokMonthly, appState.currency) + '</dd></div>'
    + '<div class="balance-row"><dt>' + nominalGdp.label + '<small>Per capita $' + nominalGdp.perCapitaUsd.toLocaleString('en-US') + ' · Surplus ' + formatBillions(nominalGdp.tradeSurplusNokBn, appState.currency) + ' · ' + nominalGdp.source + '</small></dt><dd class="num">' + formatBillions(nominalGdp.nokBn, appState.currency) + '</dd></div>'
    + '</dl>'
    + '<div class="quick-links-bar"><a href="#/explorer?id=cpi_annual&compare=policy_rate">CPI Calculator →</a>'
    + '<a href="#/regions">15-County Map →</a><a href="#/tables">CSV &amp; Calendar →</a></div>'
    + '</article></aside></section>';

  container.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.pulsePreset = btn.dataset.preset;
      renderOverviewView(container);
    });
  });
  container.querySelectorAll('[data-pulse-idx]').forEach((el) => {
    el.addEventListener('click', () => {
      appState.pulseYearIdx = Number(el.dataset.pulseIdx);
      renderOverviewView(container);
    });
  });
}

function renderFooter() {
  const footer = document.getElementById('site-footer');
  footer.innerHTML = '<div class="footer-inner">'
    + '<span><strong>NORDATLAS</strong> · Independent Open Statistical Ledger for the Kingdom of Norway (2016–2026)</span>'
    + '<span>Sources: SSB, Norges Bank, NBIM, OECD, IMF WEO, Eurostat, UN WPP, OFV, IEA · Offline static bundle</span>'
    + '</div>';
}

export async function renderCurrentRoute() {
  const { routeKey, query } = parseRoute(location.hash);
  renderMasthead(routeKey);
  const root = document.getElementById('view-root');

  if (routeKey === 'overview') {
    renderOverviewView(root);
    return;
  }
  const mod = await loadRouteModule(routeKey);
  if (!mod) return;
  if (routeKey === 'explorer') mod.renderExplorerView(root, query, appState);
  else if (routeKey === 'regions') mod.renderRegionsView(root, query, appState);
  else if (routeKey === 'tables') mod.renderTablesView(root, query, appState);
}

export function startApp() {
  renderFooter();
  window.addEventListener('hashchange', renderCurrentRoute);
  renderCurrentRoute();
}

startApp();
