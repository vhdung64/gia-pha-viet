import { Solar, Lunar } from 'lunar-javascript';

export interface LunarInfo {
  lunarDateStr: string;
  lunarFullStr: string;
  daysUntilNextAnniversary: number;
}

export function convertSolarToLunar(solarDateStr: string): LunarInfo {
  const date = new Date(solarDateStr);
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();

  const day = String(lunar.getDay()).padStart(2, '0');
  const month = String(lunar.getMonth()).padStart(2, '0');
  const yearCanChi = lunar.getYearInGanZhi();

  const currentYear = new Date().getFullYear();
  let nextAnniversaryLunar = Lunar.fromYmd(currentYear, lunar.getMonth(), lunar.getDay());
  let nextSolar = nextAnniversaryLunar.getSolar();
  let targetDate = new Date(nextSolar.getYear(), nextSolar.getMonth() - 1, nextSolar.getDay());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (targetDate < today) {
    nextAnniversaryLunar = Lunar.fromYmd(currentYear + 1, lunar.getMonth(), lunar.getDay());
    nextSolar = nextAnniversaryLunar.getSolar();
    targetDate = new Date(nextSolar.getYear(), nextSolar.getMonth() - 1, nextSolar.getDay());
  }

  const diffTime = targetDate.getTime() - today.getTime();
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return {
    lunarDateStr: `${day}/${month}`,
    lunarFullStr: `${day}/${month} (${yearCanChi})`,
    daysUntilNextAnniversary: daysLeft,
  };
}
