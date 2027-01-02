export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import * as site from "@/lib/site";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";

export async function GET() {
  const data = await site.get();
  return NextResponse.json(data);
}

export async function PUT(request: NextRequest) {
  const session = request.cookies.get(SESSION_COOKIE);
  if (!(await isValidSession(session?.value))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await request.json();
  const updated = await site.update(body);
  return NextResponse.json(updated);
}
