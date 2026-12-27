/** Dashboardlar tayanadigan stat.uz jadvallari. Skript ularni har doim yuklaydi. */
export const IDS = {
  grp: 1299,
  grpGrowth: 658,
  grpPerCapita: 660,
  population: 246,
  investment: 1326,
  investmentGrowth: 406,
  wages: 500,
  unemployed: 1313,
  labourForce: 554,
  births: 223,
  deaths: 226,
  gdpQuarterly: 1857,
  gva: 548,
  cpiMonthly: 1286,
} as const;

export type DashKey = keyof typeof IDS;
export const DASH_IDS: number[] = Object.values(IDS);

/** Respublika va 14 hudud (MHOBT kodlari). */
export const COUNTRY = '1700';
export const REGION_CODES = ['1735', '1703', '1706', '1708', '1710', '1712', '1714', '1718', '1722', '1724', '1727', '1730', '1733', '1726'];
