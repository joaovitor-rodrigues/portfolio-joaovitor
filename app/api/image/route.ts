import { NextRequest, NextResponse } from "next/server";

/**
 * Só aceita os links do Google Drive gerados por resolveImageUrl (lib/gdrive.ts).
 * O endereço buscado é remontado a partir do ID, para a rota não servir de proxy para outros sites.
 */
function driveUrl(param: string): string | null {
  try {
    const { protocol, hostname, pathname, searchParams } = new URL(param);
    const id = searchParams.get("id") ?? "";
    const valido =
      protocol === "https:" &&
      hostname === "drive.google.com" &&
      pathname === "/uc" &&
      /^[\w-]{10,100}$/.test(id);
    return valido ? `https://drive.google.com/uc?export=view&id=${id}` : null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const param = request.nextUrl.searchParams.get("url");

  if (!param) {
    return NextResponse.json({ error: "URL ausente" }, { status: 400 });
  }

  const url = driveUrl(param);

  if (!url) {
    return NextResponse.json({ error: "Só são aceitas imagens do Google Drive" }, { status: 400 });
  }

  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: {
        // Simula um browser para evitar bloqueios do Google
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Falha ao buscar imagem" }, { status: response.status });
    }

    const contentType = response.headers.get("content-type") ?? "image/jpeg";

    // Só permite tipos de imagem
    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ error: "URL não é uma imagem" }, { status: 415 });
    }

    const buffer = await response.arrayBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Erro ao buscar imagem" }, { status: 500 });
  }
}
