// Lazy-loaded global search index for NORDATLAS indicators, counties, and releases.

export const QUICK_INDEX = [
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
