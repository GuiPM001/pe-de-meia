import { NextResponse } from "next/server";
import { monthService } from "@/core/services/month.service";
import { getRequestLocale } from "@/core/utils/locale";
import { withAuth } from "@/core/utils/auth";

export const GET = withAuth(async (request, idUser) => {
  const months = await monthService.getProjectedMonthsByIdUser(idUser);

  return NextResponse.json(months, { status: 200 });
});

export const POST = withAuth(async (request, idUser) => {
  const monthRequest = await request.json();
  monthRequest.idUser = idUser;

  const month = await monthService.saveMonth(
    monthRequest,
    getRequestLocale(request),
  );

  return NextResponse.json(month, { status: 201 });
});
