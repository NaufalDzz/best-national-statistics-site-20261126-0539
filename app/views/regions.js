// Lazy-loaded Regional Atlas view: interactive 15-county SVG cartogram and sortable data table.

import { computeEnrichedCounties, MACRO_REGIONS, REGIONS_SOURCE } from '../data/regions.js';
import { renderCountyCartogramSvg } from '../charts/svg-charts.js';
import { downloadCsv } from '../utils/export.js';

const METRICS = [
  { key: 'population', label: 'Population (2025)', short: 'Population' },
  { key: 'density', label: 'Density (/km²)', short: 'Density' },
  { key: 'areaKm2', label: 'Land Area (km²)', short: 'Area km²' },
  { key: 'sharePct', label: 'National Share (%)', short: 'Share %' },
];

const regionState = {
  metric: 'population',
  macro: 'All',
  selectedCode: 'NO-32',
  sortBy: 'population',
  sortDir: 'desc',
};

export function renderRegionsView(container, query) {
  const allCounties = computeEnrichedCounties();
  if (query.code && allCounties.some((c) => c.code === query.code)) {
    regionState.selectedCode = query.code;
  }

  const paint = () => {
    const visible = regionState.macro === 'All'
      ? allCounties
      : allCounties.filter((c) => c.macro === regionState.macro);
    const visibleCodes = new Set(visible.map((c) => c.code));

    if (!visibleCodes.has(regionState.selectedCode) && visible.length) {
      regionState.selectedCode = visible[0].code;
    }

    const sorted = [...visible].sort((a, b) => {
      const av = a[regionState.sortBy];
      const bv = b[regionState.sortBy];
      if (typeof av === 'string') {
        return regionState.sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return regionState.sortDir === 'asc' ? av - bv : bv - av;
    });

    const selected = allCounties.find((c) => c.code === regionState.selectedCode) || allCounties[0];
    const maxMetricVal = Math.max(...allCounties.map((c) => c[regionState.metric]));
    const sumPop = visible.reduce((s, c) => s + c.population, 0);
    const sumArea = visible.reduce((s, c) => s + c.areaKm2, 0);
    const avgDensity = sumArea ? (sumPop / sumArea).toFixed(1) : '0.0';

    const sortArrow = (col) => (regionState.sortBy === col ? (regionState.sortDir === 'asc' ? ' ▲' : ' ▼') : '');

    container.innerHTML = `
      <section class="view-intro">
        <div>
          <p class="eyebrow">Post-2024 Administrative Reform · 2025 County Register Sum: 5,616,450 (Jan 2026 National: 5,627,400)</p>
          <h1 class="view-title">Regional Atlas of Norway</h1>
        </div>
        <div class="export-actions">
          <button type="button" class="btn-primary" id="reg-csv">Export Filtered CSV</button>
        </div>
      </section>

      <section class="control-bar regions-bar" aria-label="Regional map and table filters">
        <div class="ctrl-group">
          <span class="ctrl-label">Choropleth Metric</span>
          <div class="seg-group">
            ${METRICS.map((m) => `<button type="button" class="seg-btn${regionState.metric === m.key ? ' is-active' : ''}" data-metric="${m.key}">${m.short}</button>`).join('')}
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">Macro Region</span>
          <div class="pill-group">
            ${MACRO_REGIONS.map((mr) => {
              const count = mr === 'All' ? allCounties.length : allCounties.filter((c) => c.macro === mr).length;
              return `<button type="button" class="pill-btn${regionState.macro === mr ? ' is-active' : ''}" data-macro="${mr}">${mr} (${count})</button>`;
            }).join('')}
          </div>
        </div>
      </section>

      <section class="regions-grid">
        <div class="regions-left">
          <article class="panel-card cartogram-card">
            <div class="panel-head compact">
              <div>
                <h2 class="panel-title">15-County Geographic Tile Map</h2>
                <p class="panel-sub">Shaded by ${METRICS.find((m) => m.key === regionState.metric).label}</p>
              </div>
            </div>
            <div class="cartogram-wrap">
              ${renderCountyCartogramSvg(allCounties, regionState.metric, selected.code, visibleCodes)}
            </div>
          </article>

          <article class="panel-card county-inspector">
            <div class="inspector-head">
              <div>
                <span class="code-badge">${selected.code}</span>
                <span class="macro-tag">${selected.macro} Norway</span>
                <h2 class="inspector-name">${selected.name}</h2>
              </div>
              <span class="inspector-cap">Admin centre: <strong>${selected.capital}</strong></span>
            </div>
            <div class="inspector-stats">
              <div><span>Population</span><strong class="num">${selected.population.toLocaleString('en-US')}</strong></div>
              <div><span>Share</span><strong class="num">${selected.sharePct.toFixed(1)}%</strong></div>
              <div><span>Area</span><strong class="num">${selected.areaKm2.toLocaleString('en-US')} km²</strong></div>
              <div><span>Density</span><strong class="num">${selected.density.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} /km²</strong></div>
            </div>
            <p class="inspector-profile">${selected.profile}</p>
            <p class="card-source">${REGIONS_SOURCE}</p>
          </article>
        </div>

        <article class="panel-card regions-table-card">
          <div class="panel-head compact">
            <div>
              <h2 class="panel-title">County Statistical Ledger (${visible.length} of 15 Counties)</h2>
              <p class="panel-sub">Click any column header to sort or any row to highlight on the tile map</p>
            </div>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th><button type="button" class="th-sort" data-sort="name">County${sortArrow('name')}</button></th>
                  <th>Centre</th>
                  <th class="num-col"><button type="button" class="th-sort" data-sort="population">Population${sortArrow('population')}</button></th>
                  <th class="num-col"><button type="button" class="th-sort" data-sort="sharePct">Share${sortArrow('sharePct')}</button></th>
                  <th class="num-col"><button type="button" class="th-sort" data-sort="areaKm2">Area (km²)${sortArrow('areaKm2')}</button></th>
                  <th class="num-col"><button type="button" class="th-sort" data-sort="density">Density${sortArrow('density')}</button></th>
                </tr>
              </thead>
              <tbody>
                ${sorted.map((c) => {
                  const pctBar = Math.max(4, Math.round((c[regionState.metric] / maxMetricVal) * 100));
                  const isSel = c.code === selected.code;
                  return `<tr class="region-row${isSel ? ' is-selected' : ''}" data-county-code="${c.code}">
                    <td><strong>${c.name}</strong> <span class="row-code">${c.abbr}</span></td>
                    <td class="muted-cell">${c.capital}</td>
                    <td class="num-col">
                      <div class="bar-cell">
                        <span class="num">${c.population.toLocaleString('en-US')}</span>
                        <span class="inline-bar"><i style="width:${pctBar}%"></i></span>
                      </div>
                    </td>
                    <td class="num-col num">${c.sharePct.toFixed(1)}%</td>
                    <td class="num-col num">${c.areaKm2.toLocaleString('en-US')}</td>
                    <td class="num-col num">${c.density.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
                  </tr>`;
                }).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2"><strong>Filtered Total (${visible.length} ${visible.length === 1 ? 'county' : 'counties'})</strong></td>
                  <td class="num-col num"><strong>${sumPop.toLocaleString('en-US')}</strong></td>
                  <td class="num-col num"><strong>${((sumPop / 5616450) * 100).toFixed(1)}%</strong></td>
                  <td class="num-col num"><strong>${sumArea.toLocaleString('en-US')}</strong></td>
                  <td class="num-col num"><strong>${avgDensity}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p class="card-source">Source: ${REGIONS_SOURCE}</p>
        </article>
      </section>
    `;

    container.querySelectorAll('[data-metric]').forEach((btn) => {
      btn.addEventListener('click', () => {
        regionState.metric = btn.dataset.metric;
        regionState.sortBy = btn.dataset.metric;
        regionState.sortDir = 'desc';
        paint();
      });
    });

    container.querySelectorAll('[data-macro]').forEach((btn) => {
      btn.addEventListener('click', () => {
        regionState.macro = btn.dataset.macro;
        paint();
      });
    });

    container.querySelectorAll('[data-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const col = btn.dataset.sort;
        if (regionState.sortBy === col) {
          regionState.sortDir = regionState.sortDir === 'desc' ? 'asc' : 'desc';
        } else {
          regionState.sortBy = col;
          regionState.sortDir = col === 'name' ? 'asc' : 'desc';
        }
        paint();
      });
    });

    container.querySelectorAll('[data-county-code]').forEach((el) => {
      const pick = () => {
        regionState.selectedCode = el.dataset.countyCode;
        paint();
      };
      el.addEventListener('click', pick);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick();
        }
      });
    });

    container.querySelector('#reg-csv').addEventListener('click', () => {
      downloadCsv(
        `nordatlas-norway-counties-${regionState.macro.toLowerCase()}.csv`,
        ['ISO Code', 'County', 'Admin Centre', 'Macro Region', 'Population (2025)', 'National Share (%)', 'Area (km2)', 'Density (/km2)', 'Source'],
        sorted.map((c) => [c.code, c.name, c.capital, c.macro, c.population, c.sharePct, c.areaKm2, c.density, REGIONS_SOURCE]),
      );
    });
  };

  paint();
}
