export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import * as projetos from "@/lib/projetos";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const projeto = await projetos.getBySlug(params.slug);
  // Rascunhos só aparecem para quem está logado no painel
  const visivel =
    projeto?.publicado || (await isValidSession(request.cookies.get(SESSION_COOKIE)?.value));
  if (!projeto || !visivel) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }
  return NextResponse.json(projeto);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = request.cookies.get(SESSION_COOKIE);
  if (!(await isValidSession(session?.value))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await request.json();
  const updated = await projetos.update(params.slug, {
    ...body,
    ano: Number(body.ano),
    formato: Array.isArray(body.formato) ? body.formato : [],
    galeria: Array.isArray(body.galeria) ? body.galeria : [],
    elenco: Array.isArray(body.elenco) ? body.elenco : [],
    equipe: Array.isArray(body.equipe) ? body.equipe : [],
  });

  if (!updated) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = request.cookies.get(SESSION_COOKIE);
  if (!(await isValidSession(session?.value))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const ok = await projetos.remove(params.slug);
  if (!ok) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
