import { NextResponse } from "next/server";
import { simulationService } from "@/core/services/simulation.service";
import { getRequestLocale } from "@/core/utils/locale";
import { withAuth } from "@/core/utils/auth";

export const POST = withAuth(async (request, idUser) => {
  const simulationRequest = await request.json();

  const result = await simulationService.simulate(
    idUser,
    simulationRequest,
    getRequestLocale(request),
  );

  return NextResponse.json(result, { status: 200 });
});
