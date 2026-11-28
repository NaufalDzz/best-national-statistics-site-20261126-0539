// Lazy-loaded Data Tables, 2026 Release Calendar, and Methodology Glossary view.

import {
  DOMAINS,
  METHODOLOGY_GLOSSARY,
  RELEASE_CALENDAR_2026,
  SERIES_CATALOG,
  YEARS,
} from '../data/timeseries.js';
import { downloadCsv, downloadJson, formatStatValue } from '../utils/export.js';

const tablesState = {
  domain: 'All',
  filterText: '',
  statusFilter: 'All',
};

export function renderTablesView(container, _query, appState) {
  const paint = () => {
    const q = tablesState.filterText.trim().toLowerCase();
    const rows = SERIES_CATALOG.filter((s) => {
      const okDomain = tablesState.domain === 'All' || s.domain === tablesState.domain;
      const okText = !q
        || s.title.toLowerCase().includes(q)
        || s.tableCode.toLowerCase().includes(q)
        || s.source.toLowerCase().includes(q)
        || s.domain.toLowerCase().includes(q);
      return okDomain && okText;
    });

    const releases = RELEASE_CALENDAR_2026.filter(
      (r) => tablesState.statusFilter === 'All' || r.status === tablesState.statusFilter,
    );

    container.innerHTML = `
      <section class="view-intro">
        <div>
          <p class="eyebrow">Open Statistical Catalogue · Offline CSV &amp; JSON Export</p>
          <h1 class="view-title">Verified Data Tables, Releases &amp; Methodology</h1>
        </div>
        <div class="export-actions">
          <button type="button" class="btn-primary" id="tbl-export-all">Download Full Ledger (CSV)</button>
        </div>
      </section>

      <section class="control-bar" aria-label="Dataset catalogue filters">
        <label class="ctrl-field grow-field">
          <span>Filter Datasets</span>
          <input id="tbl-search" type="search" placeholder="Search by code (NO-MAC-01), indicator, or agency..." value="${tablesState.filterText.replaceAll('"', '&quot;')}">
        </label>
        <div class="pill-group">
          ${DOMAINS.map((d) => `<button type="button" class="pill-btn${tablesState.domain === d ? ' is-active' : ''}" data-domain="${d}">${d}</button>`).join('')}
        </div>
      </section>

      <article class="panel-card">
        <div class="panel-head compact">
          <div>
            <h2 class="panel-title">Official Series Catalogue (${rows.length} of ${SERIES_CATALOG.length} Tables)</h2>
            <p class="panel-sub">Every series covers 2016–2025 with explicit source agency and methodological definition</p>
          </div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Table ID</th>
                <th>Indicator &amp; Domain</th>
                <th class="num-col">2025 Latest</th>
                <th>Coverage</th>
                <th>Source Agency</th>
                <th class="num-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((s) => {
                const latest = s.values[s.values.length - 1];
                return `<tr>
                  <td><span class="code-badge">${s.tableCode}</span></td>
                  <td><strong>${s.title}</strong><div class="muted-cell">${s.domain}</div></td>
                  <td class="num-col num"><strong>${formatStatValue(latest, s, 'actual', appState.currency)}</strong></td>
                  <td class="muted-cell">${s.yearLabel}</td>
                  <td class="muted-cell">${s.source}</td>
                  <td class="num-col">
                    <div class="row-actions">
                      <a class="mini-link" href="#/explorer?id=${s.id}">Chart →</a>
                      <button type="button" class="mini-btn" data-csv-id="${s.id}">CSV</button>
                      <button type="button" class="mini-btn" data-json-id="${s.id}">JSON</button>
                    </div>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </article>

      <section class="tables-lower">
        <article class="panel-card">
          <div class="panel-head compact">
            <div>
              <p class="eyebrow">Publication Schedule</p>
              <h2 class="panel-title">2026 Statistical Release Calendar</h2>
            </div>
            <div class="seg-group">
              ${['All', 'Published', 'Scheduled'].map((st) => `<button type="button" class="seg-btn${tablesState.statusFilter === st ? ' is-active' : ''}" data-status="${st}">${st}</button>`).join('')}
            </div>
          </div>
          <ul class="release-list">
            ${releases.map((r) => `<li class="release-item">
              <span class="release-date num">${r.date}</span>
              <div class="release-body">
                <strong>${r.title}</strong>
                <span class="muted-cell">${r.domain} · ${r.cadence} · ${r.agency}</span>
              </div>
              <span class="status-pill ${r.status === 'Published' ? 'is-pub' : 'is-sched'}">${r.status}</span>
            </li>`).join('')}
          </ul>
        </article>

        <article class="panel-card">
          <div class="panel-head compact">
            <div>
              <p class="eyebrow">Statistical Definitions</p>
              <h2 class="panel-title">Methodology Glossary</h2>
            </div>
          </div>
          <dl class="glossary-list">
            ${METHODOLOGY_GLOSSARY.map((g) => `<div class="glossary-item">
              <dt>${g.term}</dt>
              <dd>${g.definition}</dd>
            </div>`).join('')}
          </dl>
        </article>
      </section>
    `;

    const searchEl = container.querySelector('#tbl-search');
    searchEl.addEventListener('input', (e) => {
      tablesState.filterText = e.target.value;
      paint();
      const refreshed = container.querySelector('#tbl-search');
      refreshed.focus();
      refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
    });

    container.querySelectorAll('[data-domain]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tablesState.domain = btn.dataset.domain;
        paint();
      });
    });

    container.querySelectorAll('[data-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tablesState.statusFilter = btn.dataset.status;
        paint();
      });
    });

    container.querySelectorAll('[data-csv-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = SERIES_CATALOG.find((x) => x.id === btn.dataset.csvId);
        if (!s) return;
        downloadCsv(
          `nordatlas-${s.tableCode.toLowerCase()}.csv`,
          ['Year', `${s.title} (${s.unit})`, 'Source'],
          YEARS.map((yr, i) => [yr, s.values[i], s.source]),
        );
      });
    });

    container.querySelectorAll('[data-json-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = SERIES_CATALOG.find((x) => x.id === btn.dataset.jsonId);
        if (!s) return;
        downloadJson(`nordatlas-${s.tableCode.toLowerCase()}.json`, {
          tableCode: s.tableCode,
          title: s.title,
          unit: s.unit,
          source: s.source,
          methodology: s.methodology,
          observations: YEARS.map((yr, i) => ({ year: yr, value: s.values[i] })),
        });
      });
    });

    container.querySelector('#tbl-export-all').addEventListener('click', () => {
      const headers = ['Table ID', 'Indicator', 'Domain', 'Unit', ...YEARS.map(String), 'Source'];
      const dataRows = SERIES_CATALOG.map((s) => [s.tableCode, s.title, s.domain, s.unit, ...s.values, s.source]);
      downloadCsv('nordatlas-norway-2016-2025-ledger.csv', headers, dataRows);
    });
  };

  paint();
}
