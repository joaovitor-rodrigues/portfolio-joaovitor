import { NextRequest, NextResponse } from "next/server";
import { IMAGE_WIDTHS } from "@/lib/gdrive";

// Navegador: 1 dia. CDN da Vercel: 7 dias e, depois disso, serve a cópia antiga enquanto busca a nova.
const CACHE_OK = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000";
// Original servido no lugar da versão reduzida: cache curto, para tentar reduzir de novo logo.
const CACHE_FALLBACK = "public, max-age=300, s-maxage=300";

/**
 * Só aceita os links do Google Drive gerados por resolveImageUrl (lib/gdrive.ts).
 * O endereço buscado é remontado a partir do ID, para a rota não servir de proxy para outros sites.
 */
function driveId(param: string): string | null {
  try {
    const { protocol, hostname, pathname, searchParams } = new URL(param);
    const id = searchParams.get("id") ?? "";
    const valido =
      protocol === "https:" &&
      hostname === "drive.google.com" &&
      pathname === "/uc" &&
      /^[\w-]{10,100}$/.test(id);
    return valido ? id : null;
  } catch {
    return null;
  }
}

function fetchImage(url: string): Promise<Response> {
  return fetch(url, {
    redirect: "follow",
    cache: "no-store", // quem guarda a imagem é a CDN, pelo Cache-Control da resposta
    headers: {
      // Simula um browser para evitar bloqueios do Google
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    },
  });
}

/** Versão reduzida pelo próprio Google, em JPEG. Retorna null se ele não conseguir gerar. */
async function fetchResized(id: string, width: number): Promise<Response | null> {
  try {
    const response = await fetchImage(
      `https://lh3.googleusercontent.com/d/${id}=w${width}-rj-l85`
    );
    const isImage = response.headers.get("content-type")?.startsWith("image/");
    return response.ok && isImage ? response : null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const param = request.nextUrl.searchParams.get("url");

  if (!param) {
    return NextResponse.json({ error: "URL ausente" }, { status: 400 });
  }

  const id = driveId(param);

  if (!id) {
    return NextResponse.json({ error: "Só são aceitas imagens do Google Drive" }, { status: 400 });
  }

  // Só larguras conhecidas, para não multiplicar cópias da mesma imagem na CDN
  const w = request.nextUrl.searchParams.get("w");
  const width = IMAGE_WIDTHS.find((known) => String(known) === w);

  if (w !== null && !width) {
    return NextResponse.json({ error: "Largura não suportada" }, { status: 400 });
  }

  try {
    const resized = width ? await fetchResized(id, width) : null;
    const response =
      resized ?? (await fetchImage(`https://drive.google.com/uc?export=view&id=${id}`));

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
        "Cache-Control": width && !resized ? CACHE_FALLBACK : CACHE_OK,
      },
    });
  } catch {
    return NextResponse.json({ error: "Erro ao buscar imagem" }, { status: 500 });
  }
}
