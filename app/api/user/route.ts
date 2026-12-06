import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/core/services/user.service";
import { getRequestLocale } from "@/core/utils/locale";
import { withAuth } from "@/core/utils/auth";

export const GET = withAuth(async (request, idUser) => {
  const user = await userService.getById(idUser);

  return NextResponse.json(user, { status: 200 });
});

export const PUT = withAuth(async (request, idUser) => {
  const updateRequest = await request.json();
  updateRequest._id = idUser;

  await userService.update(updateRequest);

  return new NextResponse(null, { status: 204 });
});

export async function POST(request: NextRequest) {
  try {
    const registerRequest = await request.json();

    const userId = await userService.create(
      registerRequest,
      getRequestLocale(request),
    );

    return NextResponse.json(userId, { status: 201 });
  } catch (error: unknown) {
    const errorMessage = (error as Error).message;
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}
