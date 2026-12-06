import { Month } from "../types/Month";
import { Transaction } from "../types/Transaction";
import { TransactionType } from "../enums/transactionType";
import { SimulationMonth, SimulationPurchase, SimulationResult } from "../types/Simulation";
import { getClampedDate, getDaysFromMonthId } from "./date";
import { sumValues } from "./sumValues";

export const MAX_SIMULATION_MONTHS = 20;

const round = (value: number) => Math.round(value * 100) / 100;

const sumByType = (transactions: Transaction[], ...types: TransactionType[]) =>
  sumValues(transactions.filter(({ type }) => types.includes(type)));

export const getPurchases = (
  value: number,
  installments: number,
  date: string,
): SimulationPurchase[] => {
  const [year, month, day] = date.split("-").map(Number);
  const totalInCents = Math.round(value * 100);
  const installmentInCents = Math.floor(totalInCents / installments);
  const remainder = totalInCents - installmentInCents * installments;

  return Array.from({ length: installments }, (_, index) => ({
    date: getClampedDate(year, month - 1 + index, day),
    value: (installmentInCents + (index === 0 ? remainder : 0)) / 100,
  }));
};

interface SimulateMonthsParams {
  months: Pick<Month, "id">[];
  openingBalance: number;
  transactions: Transaction[];
  dailyCost: number;
  today: string;
  purchases: SimulationPurchase[];
}

export const simulateMonths = ({
  months,
  openingBalance,
  transactions,
  dailyCost,
  today,
  purchases,
}: SimulateMonthsParams): SimulationResult => {
  const purchasesByDate = new Map<string, number>();
  purchases.forEach(({ date, value }) =>
    purchasesByDate.set(date, (purchasesByDate.get(date) ?? 0) + value),
  );

  let balance = openingBalance;
  let totalPurchased = 0;

  const result: SimulationMonth[] = months.map((month) => {
    const prefix = month.id.slice(0, 7);
    const monthTransactions = transactions.filter((x) => x.idMonth === month.id);

    let lowestBalance = Infinity;
    let lowestBalanceWithPurchase = Infinity;

    for (let day = 1; day <= getDaysFromMonthId(month.id); day++) {
      const date = `${prefix}-${String(day).padStart(2, "0")}`;
      const dayTransactions = monthTransactions.filter((x) => x.date === date);

      balance +=
        sumByType(dayTransactions, TransactionType.income) -
        sumByType(
          dayTransactions,
          TransactionType.expense,
          TransactionType.daily,
          TransactionType.fixedExpense,
          TransactionType.investment,
        );

      const hasDaily = dayTransactions.some((x) => x.type === TransactionType.daily);
      if (date >= today && !hasDaily) balance -= dailyCost;

      totalPurchased += purchasesByDate.get(date) ?? 0;

      if (date < today) continue;

      lowestBalance = Math.min(lowestBalance, balance);
      lowestBalanceWithPurchase = Math.min(
        lowestBalanceWithPurchase,
        balance - totalPurchased,
      );
    }

    return {
      id: month.id,
      lowestBalance: round(lowestBalance),
      lowestBalanceWithPurchase: round(lowestBalanceWithPurchase),
    };
  });

  const lastMonth = months.at(-1);
  const lastDate = lastMonth
    ? `${lastMonth.id.slice(0, 7)}-${getDaysFromMonthId(lastMonth.id)}`
    : "";
  const uncoveredInstallments = purchases.filter((x) => x.date > lastDate).length;

  return { months: result, uncoveredInstallments };
};
