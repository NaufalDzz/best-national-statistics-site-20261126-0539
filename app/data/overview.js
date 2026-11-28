// Minimal first-paint verified overview payload for Norway (2016–2026).

export const NOK_PER_USD_2025 = 10.56;

export const PULSE_YEARS = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

export const HEADLINE_KPIS = [
  {
    id: 'population',
    domain: 'Demographics',
    label: 'Total Population',
    valueText: '5,627,400',
    deltaText: '+0.7% YoY (+38k)',
    tone: 'positive',
    color: '#1B4F8A',
    source: 'SSB / UN WPP · Jan 2026',
    spark: [5236.6, 5277.4, 5312.3, 5348.3, 5379.8, 5403.0, 5434.3, 5474.4, 5514.5, 5627.4],
  },
  {
    id: 'mainland_gdp_growth',
    domain: 'Macroeconomy',
    label: 'Mainland GDP Growth',
    valueText: '+1.6%',
    deltaText: '+1.0 pp vs 2024',
    tone: 'positive',
    color: '#1B4F8A',
    source: 'OECD / IMF WEO · 2025',
    spark: [1.1, 2.4, 2.3, 2.4, -2.3, 4.2, 3.9, 0.7, 0.6, 1.6],
  },
  {
    id: 'cpi_annual',
    domain: 'Prices & Rates',
    label: 'CPI Inflation (Annual)',
    valueText: '3.0%',
    deltaText: '-0.2 pp · Target 2.0%',
    tone: 'warn',
    color: '#C85A28',
    source: 'OECD / Norges Bank · 2025',
    spark: [3.6, 1.8, 2.8, 2.2, 1.3, 3.5, 5.8, 5.5, 3.2, 3.0],
  },
  {
    id: 'unemployment_lfs',
    domain: 'Labour Market',
    label: 'LFS Unemployment (AKU)',
    valueText: '4.4%',
    deltaText: '+0.4 pp · Empl. 69.6%',
    tone: 'negative',
    color: '#6C4F8C',
    source: 'Eurostat / AKU · 2025',
    spark: [4.7, 4.2, 3.8, 3.7, 4.6, 4.4, 3.2, 3.6, 4.0, 4.4],
  },
  {
    id: 'policy_rate',
    domain: 'Monetary Policy',
    label: 'Norges Bank Policy Rate',
    valueText: '4.00%',
    deltaText: '-0.50 pp from 4.50% peak',
    tone: 'neutral',
    color: '#C85A28',
    source: 'Norges Bank · Year-end 2025',
    spark: [0.50, 0.50, 0.75, 1.50, 0.00, 0.50, 2.75, 4.50, 4.50, 4.00],
  },
  {
    id: 'bev_share',
    domain: 'Energy Transition',
    label: 'Battery EV New Car Share',
    valueText: '95.9%',
    deltaText: '+7.0 pp · World #1',
    tone: 'positive',
    color: '#0E7C6B',
    source: 'OFV / IEA · 2025',
    spark: [15.7, 20.8, 31.2, 42.4, 54.3, 64.5, 79.3, 82.4, 88.9, 95.9],
  },
];

export const PULSE_PRESETS = {
  inflation_rates: {
    id: 'inflation_rates',
    tabLabel: 'Inflation vs Policy Rate',
    title: 'CPI Inflation vs Norges Bank Key Policy Rate (2016–2025)',
    source: 'OECD / Norges Bank · 2016–2025',
    primaryId: 'cpi_annual',
    compareId: 'policy_rate',
    unit: '%',
    primary: {
      label: 'CPI Inflation',
      color: '#C85A28',
      values: [3.6, 1.8, 2.8, 2.2, 1.3, 3.5, 5.8, 5.5, 3.2, 3.0],
    },
    secondary: {
      label: 'Policy Rate (Year-end)',
      color: '#1B4F8A',
      values: [0.50, 0.50, 0.75, 1.50, 0.00, 0.50, 2.75, 4.50, 4.50, 4.00],
    },
  },
  gdp_split: {
    id: 'gdp_split',
    tabLabel: 'Mainland vs Total GDP',
    title: 'Real GDP Growth: Mainland vs Total incl. Offshore (% YoY)',
    source: 'OECD / IMF WEO · 2016–2025',
    primaryId: 'mainland_gdp_growth',
    compareId: 'total_gdp_growth',
    unit: '%',
    primary: {
      label: 'Mainland GDP',
      color: '#1B4F8A',
      values: [1.1, 2.4, 2.3, 2.4, -2.3, 4.2, 3.9, 0.7, 0.6, 1.6],
    },
    secondary: {
      label: 'Total GDP (incl. Offshore)',
      color: '#0E7C6B',
      values: [1.1, 2.3, 0.8, 1.1, -1.3, 3.9, 3.0, 0.5, 2.1, 1.8],
    },
  },
  energy_climate: {
    id: 'energy_climate',
    tabLabel: 'EV Surge vs GHG Emissions',
    title: 'Battery EV Car Share (%) vs Territorial Emissions (Mt CO2e)',
    source: 'OFV / SSB / Environment Agency · 2016–2025',
    primaryId: 'bev_share',
    compareId: 'ghg_emissions',
    unit: '% / Mt',
    dualScale: true,
    primary: {
      label: 'Battery EV Share (%)',
      color: '#0E7C6B',
      unit: '%',
      values: [15.7, 20.8, 31.2, 42.4, 54.3, 64.5, 79.3, 82.4, 88.9, 95.9],
    },
    secondary: {
      label: 'GHG Emissions (Mt CO2e)',
      color: '#C85A28',
      unit: ' Mt',
      values: [53.2, 52.5, 52.1, 50.5, 49.3, 49.1, 48.9, 46.6, 44.9, 44.0],
    },
  },
};

export const ELECTRICITY_MIX_2025 = {
  totalTwh: 161.8,
  yoyPct: '+2.9% vs 2024 (157.2 TWh)',
  renewableShare: '98.7% renewable',
  source: 'SSB Energy / IEA · 2025',
  segments: [
    { label: 'Hydropower', twh: 145.5, share: 89.9, color: '#1B4F8A' },
    { label: 'Wind', twh: 13.9, share: 8.6, color: '#0E7C6B' },
    { label: 'Thermal', twh: 2.1, share: 1.3, color: '#C85A28' },
    { label: 'Solar PV', twh: 0.3, share: 0.2, color: '#D49A2A' },
  ],
};

export const STRUCTURAL_SNAPSHOT = {
  gpfg: {
    label: 'Sovereign Wealth Fund (GPFG)',
    nokBn: 21268,
    returnText: '+15.1% return in 2025 (+NOK 2.36 tn)',
    source: 'NBIM Annual Report · Year-end 2025',
  },
  earnings: {
    label: 'Mean Gross Monthly Earnings (FTE)',
    nokMonthly: 62070,
    medianNokMonthly: 55800,
    changeText: '+4.5% vs 2024',
    source: 'SSB Wage Statistics · 2025',
  },
  nominalGdp: {
    label: 'Nominal GDP & Goods Surplus',
    nokBn: 5350,
    perCapitaUsd: 90320,
    tradeSurplusNokBn: 630,
    source: 'IMF WEO / SSB External Trade · 2025',
  },
};

export const QUICK_SEARCH_INDEX = [
  { label: 'Total Population (5,627,400)', route: '#/explorer?id=population', tag: 'Demographics' },
  { label: 'Mainland GDP Growth (+1.6%)', route: '#/explorer?id=mainland_gdp_growth', tag: 'Macro' },
  { label: 'Total GDP Growth incl. Offshore (+1.8%)', route: '#/explorer?id=total_gdp_growth', tag: 'Macro' },
  { label: 'CPI Inflation (3.0%) & NOK Calculator', route: '#/explorer?id=cpi_annual&compare=policy_rate', tag: 'Prices' },
  { label: 'Norges Bank Policy Rate (4.00%)', route: '#/explorer?id=policy_rate&compare=cpi_annual', tag: 'Rates' },
  { label: 'LFS Unemployment Rate (4.4%)', route: '#/explorer?id=unemployment_lfs', tag: 'Labour' },
  { label: 'Employment Rate Ages 15–74 (69.6%)', route: '#/explorer?id=employment_rate', tag: 'Labour' },
  { label: 'Average Monthly Earnings (NOK 62,070)', route: '#/explorer?id=avg_monthly_wage', tag: 'Labour' },
  { label: 'Battery EV New Car Share (95.9%)', route: '#/explorer?id=bev_share', tag: 'Energy' },
  { label: 'Electricity Generation (161.8 TWh)', route: '#/explorer?id=electricity_twh', tag: 'Energy' },
  { label: 'Greenhouse Gas Emissions (44.0 Mt CO2e)', route: '#/explorer?id=ghg_emissions', tag: 'Climate' },
  { label: 'Total Fertility Rate (1.42)', route: '#/explorer?id=fertility_rate', tag: 'Demographics' },
  { label: 'Oslo County (728,714 residents)', route: '#/regions?code=NO-03', tag: 'Region' },
  { label: 'Akershus County (749,207 residents)', route: '#/regions?code=NO-32', tag: 'Region' },
  { label: 'Vestland / Bergen (658,342 residents)', route: '#/regions?code=NO-46', tag: 'Region' },
  { label: 'Rogaland / Stavanger (508,922 residents)', route: '#/regions?code=NO-11', tag: 'Region' },
  { label: 'Trøndelag / Trondheim (486,815 residents)', route: '#/regions?code=NO-50', tag: 'Region' },
  { label: '2026 Statistical Release Calendar', route: '#/tables', tag: 'Releases' },
];
