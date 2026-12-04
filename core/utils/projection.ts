import { Month } from "../types/Month";
import { getDaysFromMonthId } from "./date";

export const getTodayISO = (now: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);

const countPendingDays = (idMonth: string, today: string, daysWithDaily: Set<string>) => {
  const prefix = idMonth.slice(0, 7);
  let pending = 0;

  for (let day = 1; day <= getDaysFromMonthId(idMonth); day++) {
    const date = `${prefix}-${String(day).padStart(2, "0")}`;
    if (date >= today && !daysWithDaily.has(date)) pending++;
  }

  return pending;
};

export const projectMonths = (
  months: Month[],
  dailyDates: string[],
  dailyCost: number,
  today: string,
): Month[] => {
  const daysWithDaily = new Set(dailyDates);
  let pendingDays = 0;

  return months.map((month) => {
    pendingDays += countPendingDays(month.id, today, daysWithDaily);

    return { ...month, balance: month.balance! - pendingDays * dailyCost };
  });
};