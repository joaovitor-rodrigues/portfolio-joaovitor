import type { Metadata } from "next";
import { resolveImageUrl } from "@/lib/gdrive";
import type { Projeto } from "@/lib/projetos";

export const SITE_URL = "https://www.joaovrodrigues.com.br";
export const NOME = "João Vitor Rodrigues";

export function absoluta(caminho: string): string {
  return new URL(caminho, SITE_URL).toString();
}

/** Corta no fim de uma palavra, no tamanho que o Google costuma exibir. */
export function resumir(texto: string, limite = 155): string {
  const limpo = texto.replace(/\s+/g, " ").trim();
  if (limpo.length <= limite) return limpo;
  return limpo.slice(0, limite).replace(/[\s,.;:]+\S*$/, "") + "…";
}

interface Pagina {
  titulo: string;
  descricao: string;
  caminho: string;
  /** Link do Drive ou URL de imagem; aparece quando alguém compartilha a página. */
  imagem?: string;
  tipo?: "website" | "article" | "profile" | "video.movie";
  /** Usa o título exatamente como está, sem acrescentar o nome. */
  tituloCompleto?: boolean;
}

export function metadados({
  titulo,
  descricao,
  caminho,
  imagem,
  tipo = "website",
  tituloCompleto = false,
}: Pagina): Metadata {
  const title = tituloCompleto ? titulo : `${titulo} | ${NOME}`;
  const images = imagem ? [{ url: absoluta(resolveImageUrl(imagem, 1200)), alt: titulo }] : undefined;
  return {
    title: { absolute: title },
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: { title, description: descricao, url: caminho, siteName: NOME, locale: "pt_BR", type: tipo, images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description: descricao, images },
  };
}

/** "Curta-metragem, 2025, 13 min" */
export function fichaCurta(p: Projeto): string {
  return [p.formato?.join(", "), p.ano, p.duracao].filter(Boolean).join(", ");
}

export function descricaoProjeto(p: Projeto): string {
  const base = `${p.titulo}: ${fichaCurta(p).toLowerCase()}. ${NOME}, ${p.funcaoRealizada.toLowerCase()}.`;
  return resumir(p.sinopse ? `${base} ${p.sinopse}` : base);
}
