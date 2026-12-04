import { NextRequest, NextResponse } from "next/server";
import { monthService } from "@/core/services/month.service";
import { getRequestLocale } from "@/core/utils/locale";
import { getAuthenticatedUserId } from "@/core/utils/auth";

export async function GET(request: NextRequest) {
  try {
    const idUser = await getAuthenticatedUserId(request);
    if (!idUser) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const months = await monthService.getProjectedMonthsByIdUser(idUser);

    return NextResponse.json(months, { status: 200 });
  } catch (error: unknown) {
    const errorMessage = (error as Error).message;
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const idUser = await getAuthenticatedUserId(request);
    if (!idUser) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const monthRequest = await request.json();
    monthRequest.idUser = idUser;

    const month = await monthService.saveMonth(
      monthRequest,
      getRequestLocale(request),
    );

    return NextResponse.json(month, { status: 201 });
  } catch (error: unknown) {
    const errorMessage = (error as Error).message;
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}
