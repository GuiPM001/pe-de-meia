import { transactionService } from "@/core/services/transaction.service";
import { withAuth } from "@/core/utils/auth";
import { getRequestLocale } from "@/core/utils/locale";
import { NextResponse } from "next/server";

export const GET = withAuth(async (request, idUser) => {
  const { searchParams } = new URL(request.url);
  const idMonth = searchParams.get("idMonth") || "";

  const months = await transactionService.getTransactionsByMonthId(
    idMonth,
    idUser,
    getRequestLocale(request),
  );

  return NextResponse.json(months, { status: 200 });
});
