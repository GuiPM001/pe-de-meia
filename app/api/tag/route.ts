import { tagService } from "@/core/services/tag.service";
import { withAuth } from "@/core/utils/auth";
import { getRequestLocale } from "@/core/utils/locale";
import { NextResponse } from "next/server";

export const GET = withAuth(async (request, idUser) => {
  const tags = await tagService.getByIdUser(idUser);

  return NextResponse.json(tags, { status: 200 });
});

export const POST = withAuth(async (request, idUser) => {
  const jsonRequest = await request.json();

  const tag = await tagService.save(
    idUser,
    jsonRequest,
    getRequestLocale(request),
  );

  return NextResponse.json(tag, { status: 201 });
});
