// Lean first-paint verified Norway dataset (2016–2026) for NORDATLAS Overview.

export const NOK_PER_USD_2025 = 10.56;
export const PULSE_YEARS = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

export const HEADLINE_KPIS = [
  { id: 'population', domain: 'Demographics', label: 'Total Population', value: '5,627,400', delta: '+0.7% YoY (+38k)', tone: 'pos', color: '#1B4F8A', source: 'SSB / UN WPP · Jan 1, 2026', spark: [5237, 5277, 5312, 5348, 5380, 5403, 5434, 5474, 5515, 5627] },
  { id: 'mainland_gdp_growth', domain: 'Macroeconomy', label: 'Mainland GDP Growth', value: '+1.6%', delta: '+1.0 pp vs 2024', tone: 'pos', color: '#1B4F8A', source: 'OECD / IMF WEO · 2025', spark: [1.1, 2.4, 2.3, 2.4, -2.3, 4.2, 3.9, 0.7, 0.6, 1.6] },
  { id: 'cpi_annual', domain: 'Prices & Rates', label: 'CPI Inflation (Annual)', value: '3.0%', delta: '-0.2 pp · Target 2.0%', tone: 'warn', color: '#C85A28', source: 'OECD / Norges Bank · 2025', spark: [3.6, 1.8, 2.8, 2.2, 1.3, 3.5, 5.8, 5.5, 3.2, 3.0] },
  { id: 'unemployment_lfs', domain: 'Labour Market', label: 'LFS Unemployment (AKU)', value: '4.4%', delta: '+0.4 pp · Empl. 69.6%', tone: 'neg', color: '#6C4F8C', source: 'Eurostat / AKU · 2025', spark: [4.7, 4.2, 3.8, 3.7, 4.6, 4.4, 3.2, 3.6, 4.0, 4.4] },
  { id: 'policy_rate', domain: 'Monetary Policy', label: 'Norges Bank Policy Rate', value: '4.00%', delta: '-0.50 pp from 4.50%', tone: 'neu', color: '#C85A28', source: 'Norges Bank · Year-end 2025', spark: [0.5, 0.5, 0.75, 1.5, 0, 0.5, 2.75, 4.5, 4.5, 4.0] },
  { id: 'bev_share', domain: 'Energy Transition', label: 'Battery EV Car Share', value: '95.9%', delta: '+7.0 pp · World #1', tone: 'pos', color: '#0E7C6B', source: 'OFV / IEA · 2025', spark: [15.7, 20.8, 31.2, 42.4, 54.3, 64.5, 79.3, 82.4, 88.9, 95.9] },
];

export const PULSE_PRESETS = {
  inflation_rates: {
    id: 'inflation_rates',
    tab: 'Inflation vs Policy Rate',
    title: 'CPI Inflation vs Norges Bank Key Policy Rate (2016–2025)',
    source: 'OECD / Norges Bank · 2016–2025',
    primaryId: 'cpi_annual',
    compareId: 'policy_rate',
    p: { label: 'CPI Inflation', color: '#C85A28', values: [3.6, 1.8, 2.8, 2.2, 1.3, 3.5, 5.8, 5.5, 3.2, 3.0] },
    s: { label: 'Policy Rate (Year-end)', color: '#1B4F8A', values: [0.5, 0.5, 0.75, 1.5, 0, 0.5, 2.75, 4.5, 4.5, 4.0] },
  },
  gdp_split: {
    id: 'gdp_split',
    tab: 'Mainland vs Total GDP',
    title: 'Real GDP Growth: Mainland vs Total incl. Offshore (% YoY)',
    source: 'OECD / IMF WEO · 2016–2025',
    primaryId: 'mainland_gdp_growth',
    compareId: 'total_gdp_growth',
    p: { label: 'Mainland GDP', color: '#1B4F8A', values: [1.1, 2.4, 2.3, 2.4, -2.3, 4.2, 3.9, 0.7, 0.6, 1.6] },
    s: { label: 'Total GDP', color: '#0E7C6B', values: [1.1, 2.3, 0.8, 1.1, -1.3, 3.9, 3.0, 0.5, 2.1, 1.8] },
  },
  energy_climate: {
    id: 'energy_climate',
    tab: 'EV Surge vs Emissions',
    title: 'Battery EV Car Share (%) vs Territorial Emissions (Mt CO2e)',
    source: 'OFV / SSB / Environment Agency · 2016–2025',
    primaryId: 'bev_share',
    compareId: 'ghg_emissions',
    dual: true,
    p: { label: 'Battery EV Share', color: '#0E7C6B', values: [15.7, 20.8, 31.2, 42.4, 54.3, 64.5, 79.3, 82.4, 88.9, 95.9] },
    s: { label: 'GHG Emissions', color: '#C85A28', values: [53.2, 52.5, 52.1, 50.5, 49.3, 49.1, 48.9, 46.6, 44.9, 44.0] },
  },
};

export const ELECTRICITY_MIX_2025 = {
  totalTwh: 161.8,
  yoy: '+2.9% vs 2024',
  renewable: '98.7% renewable',
  source: 'SSB Energy / IEA · 2025',
  segments: [
    { label: 'Hydro', twh: 145.5, share: 89.9, color: '#1B4F8A' },
    { label: 'Wind', twh: 13.9, share: 8.6, color: '#0E7C6B' },
    { label: 'Thermal', twh: 2.1, share: 1.3, color: '#C85A28' },
    { label: 'Solar', twh: 0.3, share: 0.2, color: '#D49A2A' },
  ],
};

export const STRUCTURAL_SNAPSHOT = {
  gpfg: { label: 'Sovereign Wealth Fund (GPFG)', nokBn: 21268, note: '+15.1% return (+NOK 2.36 tn) · NBIM 2025' },
  earnings: { label: 'Mean Gross Monthly Wage (FTE)', nok: 62070, median: 55800, note: '+4.5% YoY · SSB Wage Statistics 2025' },
  gdp: { label: 'Nominal GDP & Goods Surplus', nokBn: 5350, perCapUsd: 90320, surplusBn: 630, note: 'IMF WEO / SSB Trade 2025' },
  nextRelease: 'Next: CPI Dec 10 · Norges Bank Dec 17 · 12 CSV/JSON Tables',
};
