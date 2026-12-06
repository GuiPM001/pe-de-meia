import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import jwt, { JwtPayload } from "jsonwebtoken";
import { authOptions } from "@/lib/authOptions";

type AuthenticatedHandler = (
  request: NextRequest,
  idUser: string,
) => Promise<NextResponse>;

export const withAuth =
  (handler: AuthenticatedHandler) => async (request: NextRequest) => {
    try {
      const idUser = await getAuthenticatedUserId(request);

      if (!idUser) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }

      return await handler(request, idUser);
    } catch (error: unknown) {
      const errorMessage = (error as Error).message;
      return NextResponse.json({ message: errorMessage }, { status: 500 });
    }
  };

const getAuthenticatedUserId = async (
  request: NextRequest,
): Promise<string | null> => {
  const authorization = request.headers.get("authorization");

  if (authorization) {
    const [scheme, token] = authorization.split(" ");
    const secret = process.env.API_TOKEN_SECRET;
    if (scheme !== "Bearer" || !token || !secret) return null;

    try {
      const payload = jwt.verify(token, secret, {
        algorithms: ["HS256"],
        issuer: "pe-de-meia",
        audience: "pe-de-meia-api",
      }) as JwtPayload;

      return typeof payload.sub === "string" ? payload.sub : null;
    } catch {
      return null;
    }
  }

  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
};
