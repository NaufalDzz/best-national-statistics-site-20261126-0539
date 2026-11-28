// Lazy-loaded Overview view: 6 headline Norway KPIs, Macroeconomic Pulse SVG, Electricity Mix & Balance Ledger.

import {
  ELECTRICITY_MIX_2025,
  HEADLINE_KPIS,
  NOK_PER_USD_2025,
  PULSE_PRESETS,
  PULSE_YEARS,
  STRUCTURAL_SNAPSHOT,
} from '../data/overview.js';

function niceScale(arr, steps = 4) {
  const lo = Math.min(...arr);
  const hi = Math.max(...arr);
  const rawMin = lo >= 0 ? 0 : lo;
  const rawStep = (hi - rawMin || 1) / steps;
  const pow = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / pow;
  const nice = norm <= 1 ? 1 : norm <= 1.5 ? 1.5 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  const step = nice * pow;
  const min = lo >= 0 ? 0 : Math.floor(lo / step) * step;
  const max = Math.ceil(hi / step) * step;
  return { min, max: max === min ? min + step : max, step };
}

function formatBillions(nokBn, curr) {
  if (curr === 'USD') {
    const u = nokBn / NOK_PER_USD_2025;
    return u >= 1000 ? '$' + (u / 1000).toFixed(2) + ' tn' : '$' + u.toFixed(1) + ' bn';
  }
  return nokBn >= 10000 ? 'NOK ' + (nokBn / 1000).toFixed(2) + ' tn' : 'NOK ' + nokBn.toLocaleString('en-US') + ' bn';
}

function formatWage(nok, curr) {
  return curr === 'USD'
    ? '$' + Math.round(nok / NOK_PER_USD_2025).toLocaleString('en-US')
    : 'NOK ' + nok.toLocaleString('en-US');
}

function sparkSvg(vals, color) {
  const w = 84;
  const h = 22;
  const lo = Math.min(...vals);
  const span = Math.max(...vals) - lo || 1;
  const pts = vals.map((v, i) => [
    (2 + (i / (vals.length - 1)) * (w - 4)).toFixed(1),
    (h - 2 - ((v - lo) / span) * (h - 4)).toFixed(1),
  ]);
  const poly = pts.map((p) => p[0] + ',' + p[1]).join(' ');
  const last = pts[pts.length - 1];
  return '<svg class="sparkline-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">'
    + '<polygon points="2,' + (h - 2) + ' ' + poly + ' ' + (w - 2) + ',' + (h - 2) + '" fill="' + color + '" fill-opacity="0.12"></polygon>'
    + '<polyline points="' + poly + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></polyline>'
    + '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="2.4" fill="' + color + '"></circle></svg>';
}

function pulseChartSvg(preset, selIdx) {
  const w = 640;
  const h = 182;
  const dual = Boolean(preset.dual);
  const pL = 42;
  const pR = dual ? 46 : 56;
  const pT = 14;
  const pB = 24;
  const pw = w - pL - pR;
  const ph = h - pT - pB;
  const pV = preset.p.values;
  const sV = preset.s.values;
  const pb = dual ? niceScale(pV, 4) : niceScale([...pV, ...sV], 4);
  const sb = dual ? niceScale(sV, 4) : pb;
  const xAt = (i) => pL + (i / (PULSE_YEARS.length - 1)) * pw;
  const yAt = (v, b) => pT + ph - ((v - b.min) / (b.max - b.min)) * ph;

  let grid = '';
  const ticks = Math.round((pb.max - pb.min) / pb.step);
  for (let g = 0; g <= ticks; g++) {
    const frac = g / ticks;
    const y = (pT + ph - frac * ph).toFixed(1);
    const lv = pb.min + g * pb.step;
    const lTxt = (Number.isInteger(lv) ? lv.toFixed(0) : lv.toFixed(1)) + '%';
    grid += '<line x1="' + pL + '" y1="' + y + '" x2="' + (w - pR) + '" y2="' + y + '" stroke="#E6E1D6"></line>'
      + '<text x="' + (pL - 6) + '" y="' + (Number(y) + 3.5).toFixed(1) + '" text-anchor="end" class="svg-axis-label">' + lTxt + '</text>';
    if (dual) {
      const rv = sb.min + frac * (sb.max - sb.min);
      grid += '<text x="' + (w - pR + 6) + '" y="' + (Number(y) + 3.5).toFixed(1) + '" text-anchor="start" class="svg-axis-label" fill="' + preset.s.color + '">' + rv.toFixed(0) + 'Mt</text>';
    }
  }
  if (pb.min < 0 && pb.max > 0) {
    const zy = yAt(0, pb).toFixed(1);
    grid += '<line x1="' + pL + '" y1="' + zy + '" x2="' + (w - pR) + '" y2="' + zy + '" stroke="#8F9BA8" stroke-dasharray="3 3"></line>';
  }

  const pPts = pV.map((v, i) => [xAt(i), yAt(v, pb)]);
  const sPts = sV.map((v, i) => [xAt(i), yAt(v, sb)]);
  const pLine = pPts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const sLine = sPts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const baseY = (pb.min < 0 && pb.max > 0 ? yAt(0, pb) : pT + ph).toFixed(1);
  const pArea = pPts[0][0].toFixed(1) + ',' + baseY + ' ' + pLine + ' ' + pPts[pPts.length - 1][0].toFixed(1) + ',' + baseY;

  let endLbl = '';
  if (!dual) {
    let py = pPts[pPts.length - 1][1];
    let sy = sPts[sPts.length - 1][1];
    if (Math.abs(py - sy) < 15) {
      if (py <= sy) { py -= 8; sy += 8; } else { py += 8; sy -= 8; }
    }
    const ex = (pPts[pPts.length - 1][0] + 6).toFixed(1);
    const sDec = preset.id === 'inflation_rates' ? 2 : 1;
    endLbl = '<text x="' + ex + '" y="' + (py + 3.5).toFixed(1) + '" class="svg-end-label" fill="' + preset.p.color + '">' + pV[pV.length - 1].toFixed(1) + '%</text>'
      + '<text x="' + ex + '" y="' + (sy + 3.5).toFixed(1) + '" class="svg-end-label" fill="' + preset.s.color + '">' + sV[sV.length - 1].toFixed(sDec) + '%</text>';
  }

  const colW = (pw / PULSE_YEARS.length).toFixed(1);
  let dots = '';
  PULSE_YEARS.forEach((yr, i) => {
    const sel = i === selIdx;
    const x = xAt(i);
    if (i % 2 === 0 || i === PULSE_YEARS.length - 1) {
      dots += '<text x="' + x.toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle" class="svg-axis-label' + (sel ? ' is-active' : '') + '">' + yr + '</text>';
    }
    dots += '<circle cx="' + pPts[i][0].toFixed(1) + '" cy="' + pPts[i][1].toFixed(1) + '" r="' + (sel ? 4.5 : 2.7) + '" fill="' + (sel ? '#FFF' : preset.p.color) + '" stroke="' + preset.p.color + '" stroke-width="' + (sel ? 2.4 : 1) + '" data-pulse-idx="' + i + '" class="chart-hit-dot"></circle>'
      + '<circle cx="' + sPts[i][0].toFixed(1) + '" cy="' + sPts[i][1].toFixed(1) + '" r="' + (sel ? 4.1 : 2.5) + '" fill="' + (sel ? '#FFF' : preset.s.color) + '" stroke="' + preset.s.color + '" stroke-width="' + (sel ? 2.2 : 1) + '" data-pulse-idx="' + i + '" class="chart-hit-dot"></circle>'
      + '<rect x="' + (x - Number(colW) / 2).toFixed(1) + '" y="' + pT + '" width="' + colW + '" height="' + ph + '" fill="transparent" data-pulse-idx="' + i + '" class="chart-hit-zone"><title>' + yr + '</title></rect>';
  });

  return '<svg class="main-chart-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + preset.title + '">'
    + grid + '<line x1="' + xAt(selIdx).toFixed(1) + '" y1="' + pT + '" x2="' + xAt(selIdx).toFixed(1) + '" y2="' + (pT + ph) + '" stroke="#0F1E2E" stroke-opacity="0.24" stroke-dasharray="3 3"></line>'
    + '<polygon points="' + pArea + '" fill="' + preset.p.color + '" fill-opacity="0.10"></polygon>'
    + '<polyline points="' + pLine + '" fill="none" stroke="' + preset.p.color + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></polyline>'
    + '<polyline points="' + sLine + '" fill="none" stroke="' + preset.s.color + '" stroke-width="2.2" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round"></polyline>'
    + dots + endLbl + '</svg>';
}

function mixBarSvg() {
  const w = 400;
  let x = 0;
  let rects = '';
  for (const s of ELECTRICITY_MIX_2025.segments) {
    const sw = Math.max(4, (s.share / 100) * w);
    rects += '<rect x="' + x.toFixed(1) + '" y="1" width="' + sw.toFixed(1) + '" height="16" fill="' + s.color + '"><title>' + s.label + ': ' + s.twh + ' TWh (' + s.share + '%)</title></rect>';
    x += sw;
  }
  return '<svg class="mix-bar-svg" viewBox="0 0 ' + w + ' 18" role="img" aria-label="2025 Norway electricity mix"><clipPath id="ov-mix"><rect x="0" y="1" width="' + w + '" height="16" rx="4"></rect></clipPath><g clip-path="url(#ov-mix)">' + rects + '</g></svg>';
}

export function renderOverviewView(container, _query, state) {
  const preset = PULSE_PRESETS[state.preset] || PULSE_PRESETS.inflation_rates;
  const yr = PULSE_YEARS[state.yearIdx];
  const pFmt = preset.p.values[state.yearIdx].toFixed(1) + '%';
  const sFmt = preset.dual
    ? preset.s.values[state.yearIdx].toFixed(1) + ' Mt'
    : preset.s.values[state.yearIdx].toFixed(preset.id === 'inflation_rates' ? 2 : 1) + '%';

  const { gpfg, earnings, gdp, nextRelease } = STRUCTURAL_SNAPSHOT;
  const kpiHtml = HEADLINE_KPIS.map((k) => '<a class="kpi-card" href="#/explorer?id=' + k.id + '">'
    + '<div class="kpi-top"><span class="kpi-domain">' + k.domain + '</span><span class="delta-pill tone-' + k.tone + ' num">' + k.delta + '</span></div>'
    + '<div class="kpi-mid"><div><div class="kpi-label">' + k.label + '</div><div class="kpi-value num">' + k.value + '</div></div>' + sparkSvg(k.spark, k.color) + '</div>'
    + '<div class="kpi-source">' + k.source + '</div></a>').join('');

  const tabHtml = Object.values(PULSE_PRESETS).map((p) => '<button type="button" role="tab" aria-selected="' + (p.id === preset.id) + '" class="seg-btn' + (p.id === preset.id ? ' is-active' : '') + '" data-preset="' + p.id + '">' + p.tab + '</button>').join('');
  const mixLeg = ELECTRICITY_MIX_2025.segments.map((s) => '<span><i style="background:' + s.color + '"></i>' + s.label + ' <strong class="num">' + s.share + '%</strong></span>').join('');

  container.innerHTML = '<section class="hero-strip">'
    + '<div><p class="eyebrow">Kingdom of Norway · Official National Accounts &amp; Register Ledger · 2016–2026</p><h1 class="hero-title">Key Indicators for Norway</h1></div>'
    + '<div class="domain-links" aria-label="Jump to domain">'
    + '<a class="chip-link" href="#/explorer?domain=Macro">Macro</a>'
    + '<a class="chip-link" href="#/explorer?domain=Prices%20%26%20Rates">Prices</a>'
    + '<a class="chip-link" href="#/explorer?domain=Labour">Labour</a>'
    + '<a class="chip-link" href="#/explorer?domain=Energy%20%26%20Climate">Energy</a>'
    + '<a class="chip-link is-accent" href="#/regions">15 Counties →</a></div></section>'
    + '<section class="kpi-grid" aria-label="Headline national statistics">' + kpiHtml + '</section>'
    + '<section class="overview-lower">'
    + '<article class="panel-card pulse-card">'
    + '<div class="panel-head"><div><h2 class="panel-title">' + preset.title + '</h2><p class="panel-sub">Click a preset or year to inspect · Source: ' + preset.source + '</p></div>'
    + '<a class="text-action" href="#/explorer?id=' + preset.primaryId + '&compare=' + preset.compareId + '">Analyze in Explorer →</a></div>'
    + '<div class="pulse-toolbar"><div class="seg-group" role="tablist">' + tabHtml + '</div>'
    + '<div class="pulse-readout num"><span class="yr-tag">' + yr + '</span><span><i style="background:' + preset.p.color + '"></i>' + preset.p.label + ': <strong>' + pFmt + '</strong></span><span><i style="background:' + preset.s.color + '"></i>' + preset.s.label + ': <strong>' + sFmt + '</strong></span></div></div>'
    + '<div class="chart-frame">' + pulseChartSvg(preset, state.yearIdx) + '</div></article>'
    + '<aside class="structural-col">'
    + '<article class="panel-card"><div class="panel-head compact"><div><p class="eyebrow">Electricity Generation · 2025</p><h2 class="panel-title num">' + ELECTRICITY_MIX_2025.totalTwh + ' TWh <span class="badge-green">' + ELECTRICITY_MIX_2025.renewable + '</span></h2></div><span class="muted-small num">' + ELECTRICITY_MIX_2025.yoy + '</span></div>'
    + mixBarSvg() + '<div class="mix-legend">' + mixLeg + '</div><p class="card-source">Source: ' + ELECTRICITY_MIX_2025.source + '</p></article>'
    + '<article class="panel-card"><div class="panel-head compact"><div><p class="eyebrow">Sovereign Wealth, Earnings &amp; Output (' + state.currency + ')</p><h2 class="panel-title">National Balance Highlights</h2></div><span class="muted-small">1 USD = ' + NOK_PER_USD_2025 + ' NOK</span></div>'
    + '<dl class="balance-rows">'
    + '<div class="balance-row"><dt>' + gpfg.label + '<small>' + gpfg.note + '</small></dt><dd class="num">' + formatBillions(gpfg.nokBn, state.currency) + '</dd></div>'
    + '<div class="balance-row"><dt>' + earnings.label + '<small>Median ' + formatWage(earnings.median, state.currency) + ' · ' + earnings.note + '</small></dt><dd class="num">' + formatWage(earnings.nok, state.currency) + '</dd></div>'
    + '<div class="balance-row"><dt>' + gdp.label + '<small>Per cap. $' + gdp.perCapUsd.toLocaleString('en-US') + ' · Surplus ' + formatBillions(gdp.surplusBn, state.currency) + ' · ' + gdp.note + '</small></dt><dd class="num">' + formatBillions(gdp.nokBn, state.currency) + '</dd></div>'
    + '</dl>'
    + '<a class="release-ticker" href="#/tables"><span>' + nextRelease + '</span><strong>Open →</strong></a>'
    + '</article></aside></section>';

  container.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => { state.preset = b.dataset.preset; renderOverviewView(container, _query, state); }));
  container.querySelectorAll('[data-pulse-idx]').forEach((el) => el.addEventListener('click', () => { state.yearIdx = Number(el.dataset.pulseIdx); renderOverviewView(container, _query, state); }));
}
