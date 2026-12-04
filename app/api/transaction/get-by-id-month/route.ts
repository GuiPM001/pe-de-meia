import { transactionService } from "@/core/services/transaction.service";
import { getAuthenticatedUserId } from "@/core/utils/auth";
import { getRequestLocale } from "@/core/utils/locale";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const idUser = await getAuthenticatedUserId(request);
    if (!idUser) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const idMonth = searchParams.get("idMonth") || "";

    const months = await transactionService.getTransactionsByMonthId(
      idMonth,
      idUser,
      getRequestLocale(request),
    );

    return NextResponse.json(months, { status: 200 });
  } catch (error: unknown) {
    const errorMessage = (error as Error).message;
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}
