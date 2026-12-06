import { connectMongo } from "@/core/db/mongodb";
import { Months } from "@/core/models/months";
import { Transactions } from "@/core/models/transactions";
import { User } from "@/core/models/user";
import { SupportedLocale, t } from "@/lib/errorHandler";
import { Month } from "../types/Month";
import { Profile } from "../types/Profile";
import { SimulationRequest, SimulationResult } from "../types/Simulation";
import { Transaction } from "../types/Transaction";
import { getTodayISO } from "../utils/projection";
import {
  getPurchases,
  MAX_SIMULATION_MONTHS,
  simulateMonths,
} from "../utils/simulation";

const simulate = async (
  idUser: string,
  request: SimulationRequest,
  locale: SupportedLocale,
): Promise<SimulationResult> => {
  const { value, installments, date } = request;

  if (!value || value <= 0 || !installments || installments < 1 || !date)
    throw new Error(t(locale, "errors.simulation.fieldRequired"));

  const today = getTodayISO();

  if (date < today) throw new Error(t(locale, "errors.simulation.pastDate"));

  await connectMongo();

  const currentMonthId = `${today.slice(0, 7)}-01`;

  const [months, user] = await Promise.all([
    Months.find({ idUser }).sort({ id: 1 }).lean<Month[]>(),
    User.findById(idUser).lean<Profile>(),
  ]);

  if (!user) throw new Error(t(locale, "errors.user.userNotFound"));

  const futureMonths = months
    .filter((month) => month.id >= currentMonthId)
    .slice(0, MAX_SIMULATION_MONTHS);

  if (!futureMonths.length) return { months: [], uncoveredInstallments: 0 };

  const previousMonth = months.filter((month) => month.id < currentMonthId).at(-1);

  const transactions = await Transactions.find({
    idUser,
    idMonth: { $in: futureMonths.map((month) => month.id) },
  }).lean<Transaction[]>();

  return simulateMonths({
    months: futureMonths,
    openingBalance: previousMonth?.balance ?? 0,
    transactions,
    dailyCost: user.dailyCost ?? 0,
    today,
    purchases: getPurchases(value, installments, date),
  });
};

export const simulationService = {
  simulate,
};
