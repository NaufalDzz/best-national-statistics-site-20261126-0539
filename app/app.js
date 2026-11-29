// NORDATLAS shell: ultra-lean hash router, masthead/currency controls, and literal lazy route/search loaders.

const appState = { currency: 'NOK', preset: 'inflation_rates', yearIdx: 9, search: '' };
let searchCache = null;

const NAV = [
  ['#/', 'overview', 'Overview'],
  ['#/explorer', 'explorer', 'Explorer'],
  ['#/regions', 'regions', 'Regions'],
  ['#/tables', 'tables', 'Tables & Releases'],
];

export function loadRouteModule(routeKey) {
  if (routeKey === 'overview') return import('./views/overview.js');
  if (routeKey === 'explorer') return import('./views/explorer.js');
  if (routeKey === 'regions') return import('./views/regions.js');
  return import('./views/tables.js');
}

async function loadSearchIndex() {
  if (!searchCache) {
    const mod = await import('./data/search.js');
    searchCache = mod.QUICK_INDEX;
  }
  return searchCache;
}

export function parseRoute(hashStr) {
  const [rawPath, rawQ = ''] = ((hashStr || '#/').replace(/^#/, '') || '/').split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const query = {};
  if (rawQ) {
    for (const pair of rawQ.split('&')) {
      const [k, v = ''] = pair.split('=');
      if (k) query[decodeURIComponent(k)] = decodeURIComponent(v);
    }
  }
  const routeKey = path === '/explorer' ? 'explorer' : path === '/regions' ? 'regions' : path === '/tables' ? 'tables' : 'overview';
  return { routeKey, query };
}

export function renderMasthead(activeKey) {
  const header = document.getElementById('site-header');
  const nav = NAV.map(([h, k, l]) => '<a class="nav-link' + (k === activeKey ? ' is-active' : '') + '" href="' + h + '">' + l + '</a>').join('');
  const q = appState.search.replaceAll('"', '&quot;');
  const curr = (c) => '<button type="button" class="curr-btn' + (appState.currency === c ? ' is-active' : '') + '" data-curr="' + c + '">' + c + '</button>';

  header.innerHTML = '<div class="masthead-accent"></div><div class="masthead-inner">'
    + '<a class="brand-lockup" href="#/"><svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#1B4F8A"></rect><path d="M7 23V15h4v8H7zm7 0V11h4v12h-4zm7 0V7h4v16h-4z" fill="#F7F5F0"></path><rect x="21" y="7" width="4" height="4" fill="#C85A28"></rect></svg>'
    + '<span class="brand-text"><strong>NORDATLAS</strong><small>Norway National Statistics · Open Data Ledger</small></span></a>'
    + '<nav class="main-nav" aria-label="Primary">' + nav + '</nav>'
    + '<div class="masthead-tools"><div class="search-wrap"><input id="global-search" type="search" placeholder="Find indicator or county..." value="' + q + '"><div id="search-results" class="search-dropdown" hidden></div></div>'
    + '<div class="currency-toggle">' + curr('NOK') + curr('USD') + '</div></div></div>';

  header.querySelectorAll('[data-curr]').forEach((b) => {
    b.addEventListener('click', () => {
      if (appState.currency !== b.dataset.curr) {
        appState.currency = b.dataset.curr;
        renderCurrentRoute();
      }
    });
  });

  const input = header.querySelector('#global-search');
  const drop = header.querySelector('#search-results');
  const syncDrop = async () => {
    const q = input.value.trim().toLowerCase();
    appState.search = input.value;
    if (!q) { drop.hidden = true; drop.innerHTML = ''; return; }
    const idx = await loadSearchIndex();
    const hits = idx.filter(([lbl, , tag]) => lbl.toLowerCase().includes(q) || tag.toLowerCase().includes(q)).slice(0, 6);
    drop.innerHTML = hits.length
      ? hits.map(([lbl, href, tag]) => '<a class="search-hit" href="' + href + '"><span>' + lbl + '</span><em>' + tag + '</em></a>').join('')
      : '<div class="search-empty">No matching indicator or county</div>';
    drop.hidden = false;
  };
  input.addEventListener('input', syncDrop);
  input.addEventListener('focus', syncDrop);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const a = drop.querySelector('a.search-hit');
      if (a) { location.hash = a.getAttribute('href'); drop.hidden = true; input.blur(); }
    } else if (e.key === 'Escape') { drop.hidden = true; }
  });
  drop.addEventListener('click', () => { drop.hidden = true; appState.search = ''; });
}

export async function renderCurrentRoute() {
  const { routeKey, query } = parseRoute(location.hash);
  renderMasthead(routeKey);
  const root = document.getElementById('view-root');
  const mod = await loadRouteModule(routeKey);
  if (routeKey === 'overview') mod.renderOverviewView(root, query, appState);
  else if (routeKey === 'explorer') mod.renderExplorerView(root, query, appState);
  else if (routeKey === 'regions') mod.renderRegionsView(root, query, appState);
  else mod.renderTablesView(root, query, appState);
}

export function startApp() {
  window.addEventListener('hashchange', renderCurrentRoute);
  renderCurrentRoute();
}

startApp();
