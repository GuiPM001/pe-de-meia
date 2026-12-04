import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/core/services/user.service";
import { getRequestLocale } from "@/core/utils/locale";
import { getAuthenticatedUserId } from "@/core/utils/auth";

export async function GET(request: NextRequest) {
  try {
    const idUser = await getAuthenticatedUserId(request);
    if (!idUser) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    
    const user = await userService.getById(idUser);

    return NextResponse.json(user, { status: 200 });
  } catch (error: unknown) {
    const errorMessage = (error as Error).message;
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const idUser = await getAuthenticatedUserId(request);
    if (!idUser) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const updateRequest = await request.json();
    updateRequest._id = idUser;

    await userService.update(updateRequest);

    return new NextResponse(null, { status: 204 });
  } catch (error: unknown) {
    const errorMessage = (error as Error).message;
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const registerRequest = await request.json();

    const userId = await userService.create(registerRequest, getRequestLocale(request));

    return NextResponse.json(userId, { status: 201 });
  } catch (error: unknown) {
    const errorMessage = (error as Error).message;
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}
