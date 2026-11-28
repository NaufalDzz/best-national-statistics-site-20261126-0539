// Lazy-loaded Indicator Explorer view: dual-series comparator, NOK CPI calculator, and age pyramid.

import { AGE_PYRAMID_2026, DOMAINS, getSeriesById, SERIES_CATALOG, YEARS } from '../data/timeseries.js';
import { renderDivergingBarChartSvg, renderDualSeriesChartSvg, renderPopulationPyramidSvg } from '../charts/svg-charts.js';
import {
  computeCpiAdjustedNok,
  computeIndexSeries,
  computeYoYSeries,
  downloadCsv,
  downloadJson,
  formatStatValue,
  NOK_PER_USD,
} from '../utils/export.js';

const explorerState = {
  domain: 'All',
  primaryId: 'cpi_annual',
  compareId: 'policy_rate',
  windowKey: '2016-2025',
  transform: 'actual',
  selectedYearIdx: 9,
  calcAmount: 100000,
  calcStartYear: 2016,
  calcEndYear: 2025,
};

function getWindowSlice(windowKey) {
  if (windowKey === '2020-2025') return 4;
  if (windowKey === '2022-2025') return 6;
  return 0;
}

function applyTransform(values, transform) {
  if (transform === 'index') return computeIndexSeries(values);
  if (transform === 'yoy') return computeYoYSeries(values);
  return values;
}

function renderCalculatorOutput(currency) {
  const cpiSeries = getSeriesById('cpi_annual');
  const { adjusted, cumulativePct } = computeCpiAdjustedNok(
    explorerState.calcAmount,
    explorerState.calcStartYear,
    explorerState.calcEndYear,
    YEARS,
    cpiSeries.values,
  );
  const scale = currency === 'USD' ? 1 / NOK_PER_USD : 1;
  const prefix = currency === 'USD' ? '$' : 'NOK ';
  const baseFmt = `${prefix}${Math.round(explorerState.calcAmount * scale).toLocaleString('en-US')}`;
  const adjFmt = `${prefix}${Math.round(adjusted * scale).toLocaleString('en-US')}`;
  const sign = cumulativePct >= 0 ? '+' : '';
  return { baseFmt, adjFmt, pctText: `${sign}${cumulativePct.toFixed(1)}%` };
}

export function renderExplorerView(container, query, appState) {
  if (query.domain && DOMAINS.includes(query.domain)) {
    explorerState.domain = query.domain;
    const match = SERIES_CATALOG.find((s) => query.domain === 'All' || s.domain === query.domain);
    if (match && !query.id) explorerState.primaryId = match.id;
  }
  if (query.id && SERIES_CATALOG.some((s) => s.id === query.id)) {
    explorerState.primaryId = query.id;
    if (!query.compare) {
      explorerState.compareId = query.id === 'cpi_annual' ? 'policy_rate' : 'none';
    }
  }
  if (query.compare && (query.compare === 'none' || SERIES_CATALOG.some((s) => s.id === query.compare))) {
    explorerState.compareId = query.compare;
  }

  const paint = () => {
    const filteredSeries = explorerState.domain === 'All'
      ? SERIES_CATALOG
      : SERIES_CATALOG.filter((s) => s.domain === explorerState.domain);

    if (!filteredSeries.some((s) => s.id === explorerState.primaryId)) {
      explorerState.primaryId = filteredSeries[0].id;
    }
    const primary = getSeriesById(explorerState.primaryId);
    const compare = explorerState.compareId !== 'none' && explorerState.compareId !== primary.id
      ? getSeriesById(explorerState.compareId)
      : null;

    const startIdx = getWindowSlice(explorerState.windowKey);
    const sliceYears = YEARS.slice(startIdx);
    const pRaw = primary.values.slice(startIdx);
    const pVals = applyTransform(pRaw, explorerState.transform);
    const sVals = compare ? applyTransform(compare.values.slice(startIdx), explorerState.transform) : null;

    if (explorerState.selectedYearIdx >= sliceYears.length) {
      explorerState.selectedYearIdx = sliceYears.length - 1;
    }
    const selYear = sliceYears[explorerState.selectedYearIdx];
    const selPVal = pVals[explorerState.selectedYearIdx];
    const selSVal = sVals ? sVals[explorerState.selectedYearIdx] : null;
    const peakVal = Math.max(...pVals);
    const peakYear = sliceYears[pVals.indexOf(peakVal)];
    const minVal = Math.min(...pVals);
    const minYear = sliceYears[pVals.indexOf(minVal)];

    const formatTickFor = (s) => (v) => {
      if (explorerState.transform === 'index') return v.toFixed(0);
      if (s.currencyConvertible && appState.currency === 'USD') {
        const u = v / NOK_PER_USD;
        return `$${u >= 1000 ? `${(u / 1000).toFixed(1)}k` : Math.round(u)}`;
      }
      if (s.unit === '%') return `${Number.isInteger(v) ? v.toFixed(0) : v.toFixed(1)}%`;
      if (s.unit === 'Mt CO2e') return `${v.toFixed(0)} Mt`;
      if (s.unit === 'TWh') return `${v.toFixed(0)} TWh`;
      if (v >= 1000) return `${(v / 1000).toFixed(0)}k`;
      return Number.isInteger(v) ? v.toFixed(0) : v.toFixed(1);
    };

    const sameUnit = Boolean(compare && (explorerState.transform === 'index' || primary.unit === compare.unit));
    const chartSvg = explorerState.transform === 'yoy' && !compare
      ? renderDivergingBarChartSvg(sliceYears, pVals, { selectedIndex: explorerState.selectedYearIdx })
      : renderDualSeriesChartSvg(
          sliceYears,
          {
            label: primary.shortTitle,
            color: primary.color,
            values: pVals,
            endLabel: formatStatValue(pVals[pVals.length - 1], primary, explorerState.transform, appState.currency),
            formatTick: formatTickFor(primary),
          },
          compare
            ? {
                label: compare.shortTitle,
                color: compare.color === primary.color ? '#0E7C6B' : compare.color,
                values: sVals,
                endLabel: formatStatValue(sVals[sVals.length - 1], compare, explorerState.transform, appState.currency),
                formatTick: formatTickFor(compare),
              }
            : null,
          {
            dualAxis: Boolean(compare && !sameUnit),
            selectedIndex: explorerState.selectedYearIdx,
            ariaLabel: `${primary.title}${compare ? ` compared with ${compare.title}` : ''}`,
          },
        );

    const calc = renderCalculatorOutput(appState.currency);
    const compareColor = compare ? (compare.color === primary.color ? '#0E7C6B' : compare.color) : '';

    container.innerHTML = `
      <section class="view-intro">
        <div>
          <p class="eyebrow">Interactive Time-Series Workbench · 2016–2025</p>
          <h1 class="view-title">Indicator Explorer &amp; Inflation Calculator</h1>
        </div>
        <div class="pill-group" role="group" aria-label="Filter indicators by domain">
          ${DOMAINS.map((d) => `<button type="button" class="pill-btn${explorerState.domain === d ? ' is-active' : ''}" data-domain="${d}">${d}${d === 'All' ? ` (${SERIES_CATALOG.length})` : ''}</button>`).join('')}
        </div>
      </section>

      <section class="control-bar" aria-label="Chart controls">
        <label class="ctrl-field">
          <span>Primary Series</span>
          <select id="exp-primary">
            ${filteredSeries.map((s) => `<option value="${s.id}"${s.id === primary.id ? ' selected' : ''}>${s.tableCode} · ${s.shortTitle} (${s.unit})</option>`).join('')}
          </select>
        </label>
        <label class="ctrl-field">
          <span>Compare Overlay</span>
          <select id="exp-compare">
            <option value="none"${!compare ? ' selected' : ''}>None (Single Series)</option>
            ${SERIES_CATALOG.filter((s) => s.id !== primary.id).map((s) => `<option value="${s.id}"${compare && s.id === compare.id ? ' selected' : ''}>${s.shortTitle} (${s.unit})</option>`).join('')}
          </select>
        </label>
        <div class="ctrl-group">
          <span class="ctrl-label">Window</span>
          <div class="seg-group">
            ${['2016-2025', '2020-2025', '2022-2025'].map((wk) => `<button type="button" class="seg-btn${explorerState.windowKey === wk ? ' is-active' : ''}" data-window="${wk}">${wk}</button>`).join('')}
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">Transform</span>
          <div class="seg-group">
            ${[
              ['actual', 'Actual'],
              ['index', 'Index=100'],
              ['yoy', 'YoY Δ'],
            ].map(([k, lbl]) => `<button type="button" class="seg-btn${explorerState.transform === k ? ' is-active' : ''}" data-transform="${k}">${lbl}</button>`).join('')}
          </div>
        </div>
      </section>

      <section class="explorer-grid">
        <div class="explorer-main">
          <article class="panel-card">
            <div class="panel-head">
              <div>
                <h2 class="panel-title">${primary.title}${compare ? ` vs ${compare.shortTitle}` : ''}</h2>
                <p class="panel-sub">${primary.source} (${primary.yearLabel})${compare ? ` · Overlay: ${compare.source}` : ''}</p>
              </div>
              <div class="legend-inline">
                <span class="legend-chip"><i style="background:${primary.color}"></i>${primary.shortTitle}</span>
                ${compare ? `<span class="legend-chip"><i class="is-dashed" style="border-color:${compareColor}"></i>${compare.shortTitle}</span>` : ''}
              </div>
            </div>

            <div class="readout-strip">
              <div class="readout-item">
                <span class="readout-k">Selected Year (${selYear})</span>
                <strong class="readout-v num" style="color:${primary.color}">${formatStatValue(selPVal, primary, explorerState.transform, appState.currency)}</strong>
              </div>
              ${compare ? `<div class="readout-item">
                <span class="readout-k">${compare.shortTitle} (${selYear})</span>
                <strong class="readout-v num" style="color:${compareColor}">${formatStatValue(selSVal, compare, explorerState.transform, appState.currency)}</strong>
              </div>` : ''}
              <div class="readout-item">
                <span class="readout-k">Period Peak (${peakYear})</span>
                <strong class="readout-v num">${formatStatValue(peakVal, primary, explorerState.transform, appState.currency)}</strong>
              </div>
              <div class="readout-item">
                <span class="readout-k">Period Low (${minYear})</span>
                <strong class="readout-v num">${formatStatValue(minVal, primary, explorerState.transform, appState.currency)}</strong>
              </div>
            </div>

            <div class="chart-frame" id="explorer-chart-host">${chartSvg}</div>

            <div class="year-strip" role="group" aria-label="Inspect year">
              ${sliceYears.map((yr, i) => `<button type="button" class="year-chip${i === explorerState.selectedYearIdx ? ' is-active' : ''}" data-year-index="${i}">${yr}</button>`).join('')}
            </div>
          </article>

          <article class="panel-card method-strip">
            <div>
              <p class="eyebrow">${primary.tableCode} · Methodology &amp; Citation</p>
              <p class="method-note"><strong>Latest finding:</strong> ${primary.latestNote}</p>
              <p class="method-meta">${primary.methodology} · <strong>Source:</strong> ${primary.source} (${primary.yearLabel}).</p>
            </div>
            <div class="export-actions">
              <button type="button" class="btn-primary" id="exp-csv">Download CSV</button>
              <button type="button" class="btn-secondary" id="exp-json">JSON</button>
            </div>
          </article>
        </div>

        <aside class="explorer-rail">
          <article class="panel-card calc-card">
            <div class="panel-head compact">
              <div>
                <p class="eyebrow">Real Purchasing Power Tool</p>
                <h2 class="panel-title">Norwegian CPI Calculator</h2>
              </div>
            </div>
            <div class="calc-inputs">
              <label class="ctrl-field">
                <span>Amount (${appState.currency})</span>
                <input id="calc-amount" type="number" min="100" step="1000" value="${explorerState.calcAmount}">
              </label>
              <div class="calc-years">
                <label class="ctrl-field">
                  <span>From</span>
                  <select id="calc-start">
                    ${YEARS.slice(0, -1).map((y) => `<option value="${y}"${y === explorerState.calcStartYear ? ' selected' : ''}>${y}</option>`).join('')}
                  </select>
                </label>
                <label class="ctrl-field">
                  <span>To</span>
                  <select id="calc-end">
                    ${YEARS.slice(1).map((y) => `<option value="${y}"${y === explorerState.calcEndYear ? ' selected' : ''}>${y}</option>`).join('')}
                  </select>
                </label>
              </div>
            </div>
            <div class="calc-result" id="calc-output">
              <span class="calc-caption">${calc.baseFmt} in ${explorerState.calcStartYear} equals</span>
              <strong class="calc-big num">${calc.adjFmt}</strong>
              <span class="calc-delta num">Cumulative CPI: <strong>${calc.pctText}</strong> (${explorerState.calcStartYear}–${explorerState.calcEndYear})</span>
            </div>
            <p class="card-source">Compounded from annual Norway CPI · OECD / SSB (2016–2025)</p>
          </article>

          <article class="panel-card pyramid-card">
            <div class="panel-head compact">
              <div>
                <p class="eyebrow">Demographic Structure · 5.63M</p>
                <h2 class="panel-title">Age Pyramid (2025–2026)</h2>
              </div>
            </div>
            ${renderPopulationPyramidSvg(AGE_PYRAMID_2026.brackets)}
            <div class="mini-facts">
              <span>Median age <strong class="num">${AGE_PYRAMID_2026.medianAge} yrs</strong></span>
              <span>Life exp. <strong class="num">${AGE_PYRAMID_2026.lifeExpectancy} yrs</strong></span>
              <span>Fertility <strong class="num">${AGE_PYRAMID_2026.fertilityRate}</strong></span>
            </div>
            <p class="card-source">${AGE_PYRAMID_2026.source}</p>
          </article>
        </aside>
      </section>
    `;

    container.querySelectorAll('[data-domain]').forEach((btn) => {
      btn.addEventListener('click', () => {
        explorerState.domain = btn.dataset.domain;
        paint();
      });
    });

    container.querySelector('#exp-primary').addEventListener('change', (e) => {
      explorerState.primaryId = e.target.value;
      if (explorerState.compareId === explorerState.primaryId) explorerState.compareId = 'none';
      paint();
    });

    container.querySelector('#exp-compare').addEventListener('change', (e) => {
      explorerState.compareId = e.target.value;
      paint();
    });

    container.querySelectorAll('[data-window]').forEach((btn) => {
      btn.addEventListener('click', () => {
        explorerState.windowKey = btn.dataset.window;
        explorerState.selectedYearIdx = 99;
        paint();
      });
    });

    container.querySelectorAll('[data-transform]').forEach((btn) => {
      btn.addEventListener('click', () => {
        explorerState.transform = btn.dataset.transform;
        paint();
      });
    });

    container.querySelectorAll('[data-year-index]').forEach((el) => {
      el.addEventListener('click', () => {
        explorerState.selectedYearIdx = Number(el.dataset.yearIndex);
        paint();
      });
    });

    const amountEl = container.querySelector('#calc-amount');
    const startEl = container.querySelector('#calc-start');
    const endEl = container.querySelector('#calc-end');
    const updateCalc = () => {
      explorerState.calcAmount = Math.max(0, Number(amountEl.value) || 0);
      explorerState.calcStartYear = Number(startEl.value);
      explorerState.calcEndYear = Number(endEl.value);
      const next = renderCalculatorOutput(appState.currency);
      const out = container.querySelector('#calc-output');
      out.innerHTML = `
        <span class="calc-caption">${next.baseFmt} in ${explorerState.calcStartYear} equals</span>
        <strong class="calc-big num">${next.adjFmt}</strong>
        <span class="calc-delta num">Cumulative CPI: <strong>${next.pctText}</strong> (${explorerState.calcStartYear}–${explorerState.calcEndYear})</span>
      `;
    };
    amountEl.addEventListener('input', updateCalc);
    startEl.addEventListener('change', updateCalc);
    endEl.addEventListener('change', updateCalc);

    container.querySelector('#exp-csv').addEventListener('click', () => {
      const headers = compare
        ? ['Year', `${primary.title} (${primary.unit})`, `${compare.title} (${compare.unit})`, 'Source']
        : ['Year', `${primary.title} (${primary.unit})`, 'Source'];
      const rows = sliceYears.map((yr, i) => (compare
        ? [yr, pVals[i], sVals[i], `${primary.source} / ${compare.source}`]
        : [yr, pVals[i], primary.source]));
      downloadCsv(`nordatlas-${primary.id}-${explorerState.windowKey}.csv`, headers, rows);
    });

    container.querySelector('#exp-json').addEventListener('click', () => {
      downloadJson(`nordatlas-${primary.id}-${explorerState.windowKey}.json`, {
        portal: 'NORDATLAS — Norway National Statistics',
        tableCode: primary.tableCode,
        indicator: primary.title,
        transform: explorerState.transform,
        source: primary.source,
        years: sliceYears,
        values: pVals,
        compare: compare ? { id: compare.id, title: compare.title, values: sVals } : null,
      });
    });
  };

  paint();
}
