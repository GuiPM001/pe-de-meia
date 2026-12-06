import { transactionService } from "@/core/services/transaction.service";
import { getRequestLocale } from "@/core/utils/locale";
import { NextResponse } from "next/server";
import { withAuth } from "@/core/utils/auth";

export const POST = withAuth(async (request, idUser) => {
  const jsonRequest = await request.json();
  jsonRequest.idUser = idUser;

  const newTransaction = await transactionService.registerTransaction(
    jsonRequest,
    getRequestLocale(request),
  );

  return NextResponse.json(newTransaction, { status: 201 });
});

export const DELETE = withAuth(async (request) => {
  const jsonRequest = await request.json();

  await transactionService.deleteTransaction(
    jsonRequest.transaction,
    jsonRequest.deleteRecurrent,
  );

  return NextResponse.json({ status: 200 });
});

export const PUT = withAuth(async (request, idUser) => {
  const jsonRequest = await request.json();
  jsonRequest.idUser = idUser;

  const updatedTransaction = await transactionService.updateTransaction(
    jsonRequest,
    getRequestLocale(request),
  );

  return NextResponse.json(updatedTransaction, { status: 200 });
});
