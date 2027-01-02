import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_SECONDS, createSession, isCorrectPassword } from "@/lib/session";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const session = (await isCorrectPassword(body?.password)) ? await createSession() : null;

  if (!session) {
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, session, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_SECONDS,
    path: "/",
  });
  return response;
}
