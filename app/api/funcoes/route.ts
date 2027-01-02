export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import * as funcoes from "@/lib/funcoes";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";

export async function GET() {
  const all = await funcoes.getAll();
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

  if (!body.departamentoId?.trim()) {
    return NextResponse.json({ error: "Departamento é obrigatório" }, { status: 400 });
  }

  const nova = await funcoes.create({
    nome: body.nome.trim(),
    departamentoId: body.departamentoId.trim(),
  });
  return NextResponse.json(nova, { status: 201 });
}
