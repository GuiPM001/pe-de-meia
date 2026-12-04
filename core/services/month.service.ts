import { Month } from "../types/Month";
import { connectMongo } from "@/core/db/mongodb";
import { Months } from "@/core/models/months";
import { User } from "@/core/models/user";
import { Transactions } from "@/core/models/transactions";
import { TransactionType } from "../enums/transactionType";
import { Transaction } from "../types/Transaction";
import { transactionService } from "./transaction.service";
import { SupportedLocale, t } from "@/lib/errorHandler";
import { Profile } from "../types/Profile";
import { getTodayISO, projectMonths } from "../utils/projection";
import "@/core/utils/date.extensions";

const getMonthsByIdUser = async (idUser: string) => {
  await connectMongo();

  return await Months.find({ idUser });
};

const getAllMonthsByIdUser = async (idUser: string): Promise<Month[]> => {
  await connectMongo();

  return await Months.find({ idUser });
};

const saveMonth = async (month: Month, locale: SupportedLocale) => {
  if (!month.idUser || !month.id)
    throw new Error(t(locale, "errors.month.fieldRequired"));

  await connectMongo();

  const user: Profile | null = await User.findById({ _id: month.idUser });

  if (!user)
    throw new Error(t(locale, "errors.user.userNotFound"));

  const monthRegistered = await Months.findOne({
    id: month.id,
    idUser: month.idUser,
  });

  if (monthRegistered) throw new Error(t(locale, "errors.month.alreadyExist"));

  const previousMonth = await Months.findOne({
    idUser: month.idUser,
    id: { $lt: month.id },
  }).sort({ id: -1 });

  const updatedMonth = await transactionService.registerRecurrentTransactionsNewMonth({
    id: month.id,
    idUser: month.idUser,
    balance: previousMonth?.balance ?? 0,
    invested: 0,
  });

  await Months.create(updatedMonth);
  return updatedMonth;
};

const saveMonthsNewUser = async (idUser: string) => {
  await connectMongo();

  const [year, month] = getTodayISO().split("-").map(Number);

  for (let i = 0; i < 6; i++) {
    const id = new Date(year, month - 1 + i, 1).toISODateString();
    await Months.create({ idUser, id, balance: 0, invested: 0 });
  }
};

const updateMonthBalance = async (
  month: Month,
  transaction: Pick<Transaction, "type" | "value" | "idUser" | "idMonth">,
  isDelete: boolean
) => {
  await connectMongo();
  let totalInvested = month.invested;

  if (transaction.type === TransactionType.investment && transaction.idMonth === month.id) {
    totalInvested = isDelete
      ? month.invested! - transaction.value!
      : month.invested! + transaction.value!;
  }

  const totalBalance = getTotalBalance(transaction, month, isDelete);

  await Months.updateOne(
    { id: month.id, idUser: transaction.idUser },
    { $set: { balance: totalBalance, invested: totalInvested } },
    { new: true }
  );
};

const getTotalBalance = (
  transaction: Pick<Transaction, "type" | "value">,
  month: Month,
  isDelete: boolean
) => {
  if (
    (transaction.type === TransactionType.income && isDelete) ||
    (transaction.type === TransactionType.expense && !isDelete) ||
    (transaction.type === TransactionType.daily && !isDelete) ||
    (transaction.type === TransactionType.fixedExpense && !isDelete) ||
    (transaction.type === TransactionType.investment && !isDelete)
  )
    return month.balance! - transaction.value!;

  return month.balance! + transaction.value!;
};

const getMonthById = async (idUser: string, idMonth: string) => {
  await connectMongo();

  return await Months.findOne({
    id: idMonth,
    idUser,
  });
};

const updateActualMonthBalance = async (
  idMonth: string,
  idUser: string,
  newBalance: number,
) => {
  await Months.updateOne(
    { id: idMonth, idUser: idUser },
    { $set: { balance: newBalance } },
  );
};

const updateBalance = async (updatedMonth: Omit<Month, "invested">) => {
  await connectMongo();

  const months = (await getMonthsByIdUser(updatedMonth.idUser))
    .filter((month) => month.id >= updatedMonth.id)
    .sort((a, b) => a.id.localeCompare(b.id));

  if (!months.length) return;

  const balanceDiference = (updatedMonth.balance ?? 0) - (months[0].balance ?? 0);

  for (const month of months) {
    const newBalance = (month.balance ?? 0) + balanceDiference;
    await monthService.updateActualMonthBalance(month.id, updatedMonth.idUser, newBalance);  
  }
};

const getProjectedMonthsByIdUser = async (idUser: string): Promise<Month[]> => {
  await connectMongo();

  const today = getTodayISO();

  const [months, user, dailyTransactions] = await Promise.all([
    Months.find({ idUser }).sort({ id: 1 }).lean<Month[]>(),
    User.findById(idUser).lean<Profile>(),
    Transactions.find({ idUser, type: TransactionType.daily, date: { $gte: today } })
      .select("date")
      .lean<Transaction[]>(),
  ]);

  return projectMonths(
    months,
    dailyTransactions.map((transaction) => transaction.date),
    user?.dailyCost ?? 0,
    today,
  );
};

export const monthService = {
  saveMonth,
  saveMonthsNewUser,
  getMonthsByIdUser,
  getAllMonthsByIdUser,
  updateMonthBalance,
  getMonthById,
  updateActualMonthBalance,
  getProjectedMonthsByIdUser,
  updateBalance
};
