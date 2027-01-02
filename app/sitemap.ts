import type { MetadataRoute } from "next";
import { getAll as getProjetos } from "@/lib/projetos";
import { getAll as getCategorias } from "@/lib/categorias";
import { absoluta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projetos, categorias] = await Promise.all([getProjetos(), getCategorias()]);
  const publicados = projetos.filter((p) => p.publicado);
  const comProjetos = categorias.filter((c) => publicados.some((p) => p.categorias.includes(c.id)));

  return [
    { url: absoluta("/"), priority: 1 },
    { url: absoluta("/projetos"), priority: 0.9 },
    { url: absoluta("/sobre"), priority: 0.7 },
    { url: absoluta("/contato"), priority: 0.7 },
    ...publicados.map((p) => ({ url: absoluta(`/projetos/${p.slug}`), priority: 0.8 })),
    ...comProjetos.map((c) => ({ url: absoluta(`/projetos?categoria=${c.slug}`), priority: 0.5 })),
  ];
}
