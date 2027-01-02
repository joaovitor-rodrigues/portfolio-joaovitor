export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import * as departamentos from "@/lib/departamentos";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";

export async function GET() {
  const all = await departamentos.getAll();
  return NextResponse.json(all);
}

export async function POST(request: NextRequest) {
  const session = request.cookies.get(SESSION_COOKIE);
  if (!(await isValidSession(session?.value))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await request.json();

  if (!body.nome?.trim()) {
    return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 });
  }

  const novo = await departamentos.create({ nome: body.nome.trim() });
  return NextResponse.json(novo, { status: 201 });
}
