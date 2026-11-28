// All 15 post-2024 Norwegian counties (Fylker) with verified 2025 population, area, and cartogram coordinates.

export const REGIONS_SOURCE = 'SSB Regional Population & Land Register / Eurostat NUTS-3 · 2025';

export const MACRO_REGIONS = ['All', 'Eastern', 'Western', 'Northern', 'Central', 'Southern'];

export const COUNTIES_2025 = [
  { code: 'NO-56', abbr: 'FIN', name: 'Finnmark', capital: 'Vadsø', macro: 'Northern', population: 75050, areaKm2: 48631, col: 4, row: 0, profile: 'Arctic fisheries, aquaculture & wind energy' },
  { code: 'NO-55', abbr: 'TRO', name: 'Troms', capital: 'Tromsø', macro: 'Northern', population: 170400, areaKm2: 25862, col: 3, row: 1, profile: 'Arctic university research, seafood & maritime' },
  { code: 'NO-18', abbr: 'NOR', name: 'Nordland', capital: 'Bodø', macro: 'Northern', population: 243500, areaKm2: 38482, col: 2, row: 2, profile: 'Hydro-powered aluminium, metals & salmon farming' },
  { code: 'NO-50', abbr: 'TRL', name: 'Trøndelag', capital: 'Steinkjer', macro: 'Central', population: 486815, areaKm2: 42202, col: 2, row: 3, profile: 'Technology R&D (Trondheim), agriculture & subsea' },
  { code: 'NO-15', abbr: 'MRO', name: 'Møre og Romsdal', capital: 'Molde', macro: 'Western', population: 272400, areaKm2: 14356, col: 1, row: 4, profile: 'Maritime shipbuilding cluster & seafood exports' },
  { code: 'NO-34', abbr: 'INN', name: 'Innlandet', capital: 'Hamar', macro: 'Eastern', population: 379500, areaKm2: 52114, col: 2, row: 4, profile: 'Forestry, inland agriculture & hydropower' },
  { code: 'NO-46', abbr: 'VSL', name: 'Vestland', capital: 'Bergen', macro: 'Western', population: 658342, areaKm2: 33868, col: 1, row: 5, profile: 'Western maritime capital, finance & green hydro' },
  { code: 'NO-33', abbr: 'BUS', name: 'Buskerud', capital: 'Drammen', macro: 'Eastern', population: 271200, areaKm2: 14927, col: 2, row: 5, profile: 'Port logistics, advanced manufacturing & services' },
  { code: 'NO-32', abbr: 'AKE', name: 'Akershus', capital: 'Oslo', macro: 'Eastern', population: 749207, areaKm2: 5245, col: 3, row: 5, profile: 'Fast-growing capital metro ring, aviation & ICT' },
  { code: 'NO-11', abbr: 'ROG', name: 'Rogaland', capital: 'Stavanger', macro: 'Western', population: 508922, areaKm2: 9376, col: 1, row: 6, profile: 'Offshore energy HQ, renewables & food production' },
  { code: 'NO-40', abbr: 'TEL', name: 'Telemark', capital: 'Skien', macro: 'Eastern', population: 177800, areaKm2: 15296, col: 2, row: 6, profile: 'Process industry, hydro power & clean chemistry' },
  { code: 'NO-03', abbr: 'OSL', name: 'Oslo', capital: 'Oslo', macro: 'Eastern', population: 728714, areaKm2: 454, col: 3, row: 6, profile: 'National capital: finance, ICT, public HQ & trade' },
  { code: 'NO-31', abbr: 'OST', name: 'Østfold', capital: 'Sarpsborg', macro: 'Eastern', population: 314400, areaKm2: 4181, col: 4, row: 6, profile: 'Cross-border freight corridor & bio-industry' },
  { code: 'NO-42', abbr: 'AGD', name: 'Agder', capital: 'Kristiansand', macro: 'Southern', population: 322200, areaKm2: 16434, col: 2, row: 7, profile: 'Battery materials, refining, ports & tourism' },
  { code: 'NO-39', abbr: 'VSF', name: 'Vestfold', capital: 'Tønsberg', macro: 'Eastern', population: 258000, areaKm2: 2221, col: 3, row: 7, profile: 'Microelectronics, maritime tech & horticulture' },
];

export function computeEnrichedCounties() {
  const totalPop = COUNTIES_2025.reduce((sum, c) => sum + c.population, 0);
  return COUNTIES_2025.map((c) => ({
    ...c,
    density: Number((c.population / c.areaKm2).toFixed(1)),
    sharePct: Number(((c.population / totalPop) * 100).toFixed(2)),
  }));
}
