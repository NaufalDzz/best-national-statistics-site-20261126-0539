// NORDATLAS shell: ultra-lean hash router, masthead/search/currency controls, and literal lazy route loaders.

const appState = { currency: 'NOK', preset: 'inflation_rates', yearIdx: 9, search: '' };

const NAV = [
  ['#/', 'overview', 'Overview'],
  ['#/explorer', 'explorer', 'Explorer'],
  ['#/regions', 'regions', 'Regions'],
  ['#/tables', 'tables', 'Tables & Releases'],
];

const QUICK_INDEX = [
  ['Total Population (5,627,400)', '#/explorer?id=population', 'Demographics'],
  ['Mainland GDP Growth (+1.6%)', '#/explorer?id=mainland_gdp_growth', 'Macro'],
  ['Total GDP Growth (+1.8%)', '#/explorer?id=total_gdp_growth', 'Macro'],
  ['CPI Inflation (3.0%) & NOK Calc', '#/explorer?id=cpi_annual&compare=policy_rate', 'Prices'],
  ['Norges Bank Policy Rate (4.00%)', '#/explorer?id=policy_rate&compare=cpi_annual', 'Rates'],
  ['LFS Unemployment Rate (4.4%)', '#/explorer?id=unemployment_lfs', 'Labour'],
  ['Employment Rate 15–74 (69.6%)', '#/explorer?id=employment_rate', 'Labour'],
  ['Average Monthly Wage (NOK 62,070)', '#/explorer?id=avg_monthly_wage', 'Labour'],
  ['Battery EV New Car Share (95.9%)', '#/explorer?id=bev_share&compare=ghg_emissions', 'Energy'],
  ['Electricity Output (161.8 TWh)', '#/explorer?id=electricity_twh', 'Energy'],
  ['GHG Emissions (44.0 Mt CO2e)', '#/explorer?id=ghg_emissions', 'Climate'],
  ['Total Fertility Rate (1.42)', '#/explorer?id=fertility_rate', 'Demographics'],
  ['Oslo County (728,714)', '#/regions?code=NO-03', 'Region'],
  ['Akershus County (749,207)', '#/regions?code=NO-32', 'Region'],
  ['Vestland / Bergen (658,342)', '#/regions?code=NO-46', 'Region'],
  ['Rogaland / Stavanger (508,922)', '#/regions?code=NO-11', 'Region'],
  ['Trøndelag / Trondheim (486,815)', '#/regions?code=NO-50', 'Region'],
  ['2026 Release Calendar & CSV Tables', '#/tables', 'Releases'],
];

export function loadRouteModule(routeKey) {
  if (routeKey === 'overview') return import('./views/overview.js');
  if (routeKey === 'explorer') return import('./views/explorer.js');
  if (routeKey === 'regions') return import('./views/regions.js');
  return import('./views/tables.js');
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
  const navHtml = NAV.map(([href, key, label]) => '<a class="nav-link' + (key === activeKey ? ' is-active' : '') + '" href="' + href + '"' + (key === activeKey ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');
  const qSafe = appState.search.replaceAll('"', '&quot;');

  header.innerHTML = '<div class="masthead-accent"></div><div class="masthead-inner">'
    + '<a class="brand-lockup" href="#/" aria-label="NORDATLAS Overview">'
    + '<svg class="brand-mark" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#1B4F8A"></rect><path d="M7 23V15h4v8H7zm7 0V11h4v12h-4zm7 0V7h4v16h-4z" fill="#F7F5F0"></path><rect x="21" y="7" width="4" height="4" fill="#C85A28"></rect></svg>'
    + '<span class="brand-text"><strong>NORDATLAS</strong><small>Norway National Statistics · Open Data Ledger</small></span></a>'
    + '<nav class="main-nav" aria-label="Primary sections">' + navHtml + '</nav>'
    + '<div class="masthead-tools"><div class="search-wrap"><input id="global-search" type="search" placeholder="Find indicator or county..." value="' + qSafe + '" aria-label="Search Norwegian statistics"><div id="search-results" class="search-dropdown" hidden></div></div>'
    + '<div class="currency-toggle" role="group" aria-label="Display currency">'
    + '<button type="button" class="curr-btn' + (appState.currency === 'NOK' ? ' is-active' : '') + '" data-curr="NOK">NOK</button>'
    + '<button type="button" class="curr-btn' + (appState.currency === 'USD' ? ' is-active' : '') + '" data-curr="USD">USD</button>'
    + '</div></div></div>';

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
  const syncDrop = () => {
    const q = input.value.trim().toLowerCase();
    appState.search = input.value;
    if (!q) { drop.hidden = true; drop.innerHTML = ''; return; }
    const hits = QUICK_INDEX.filter(([lbl, , tag]) => lbl.toLowerCase().includes(q) || tag.toLowerCase().includes(q)).slice(0, 6);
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
  document.getElementById('site-footer').innerHTML = '<div class="footer-inner"><span><strong>NORDATLAS</strong> · Independent Open Statistical Ledger · Kingdom of Norway (2016–2026)</span><span>Verified sources: SSB, Norges Bank, NBIM, OECD, IMF WEO, Eurostat, UN WPP, OFV, IEA · Offline static bundle</span></div>';
  window.addEventListener('hashchange', renderCurrentRoute);
  renderCurrentRoute();
}

startApp();
