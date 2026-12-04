import { Profile } from "../types/Profile";
import { connectMongo } from "@/core/db/mongodb";
import { ProfileDocument, User } from "@/core/models/user";
import { transactionService } from "./transaction.service";
import { TransactionType } from "../enums/transactionType";
import { monthService } from "./month.service";
import { RegisterRequest } from "../types/RegisterRequest";
import { SupportedLocale, t } from "@/lib/errorHandler";
import { getDaysInMonth, getPastMonths } from "../utils/date";
import { isValidObjectId } from "mongoose";
import { getTodayISO } from "../utils/projection";
import "@/core/utils/date.extensions";

const create = async (request: RegisterRequest, locale: SupportedLocale) => {
  const { name, email, savingTarget, dailyCost } = request;

  if (!savingTarget || !dailyCost) {
    throw new Error(t(locale, "errors.user.insufficientData"));
  }

  await connectMongo();

  const user = await User.create({
    name,
    email,
    savingTarget,
    dailyCost,
  });

  await monthService.saveMonthsNewUser(user._id);

  return user._id.toString();
};

const update = async (request: Profile) => {
  const { _id, name, savingTarget } = await request;

  await connectMongo();

  const user = await User.findById(_id);

  user.name = name;
  user.savingTarget = savingTarget;

  await user.save();
};

const getById = async (id: string): Promise<Profile | null> => {
  if (!isValidObjectId(id)) return null;
  await connectMongo();

  const user = await User.findById(id).lean<Profile>();

  if (!user) return null;

  return {
    ...user,
    _id: user._id.toString(),
  };
};

const getByEmail = async (email: string): Promise<Profile | null> => {
  await connectMongo();

  const user = await User.findOne({ email }).lean<Profile>();

  if (!user) return null;

  return {
    ...user,
    _id: user._id.toString(),
  };
};

const updateDailyCost = async () => {
  await connectMongo();

  const users: ProfileDocument[] = await User.find();

  for (const user of users) {
    await calculateDailyCost(user);
    await ensureCurrentMonth(user);
  }
};

const calculateDailyCost = async (user: ProfileDocument) => {
  const qtdDays = getDaysInMonth();
  const pastMonths = getPastMonths(3);

  const transactions = await transactionService.getTransactions(pastMonths, user._id, TransactionType.daily, false);

  const totalDailyCost = transactions.reduce((acc, t) => acc + t.value!, 0);

  user.dailyCost = Math.floor(totalDailyCost / pastMonths.length / qtdDays);
  await user.save();
}

const ensureCurrentMonth = async (user: ProfileDocument) => {
  const idMonth = `${getTodayISO().slice(0, 7)}-01`;
  const idUser = user.id;

  const months = await monthService.getMonthsByIdUser(idUser);

  if (months.some((month) => month.id >= idMonth)) return;

  await monthService.saveMonth({ id: idMonth, idUser, balance: 0, invested: 0 }, "en");
};

const getAll = async () => {
  await connectMongo();
  return await User.find();
};

export const userService = {
  create,
  update,
  getById,
  getByEmail,
  updateDailyCost,
  getAll,
};
