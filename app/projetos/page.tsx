import type { Metadata } from "next";
import { cache } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProjectGrid from "@/components/ProjectGrid";
import CategoryFilter from "@/components/CategoryFilter";
import LinkSuave from "@/components/transicoes/LinkSuave";
import { getAll as getProjetos } from "@/lib/projetos";
import { getAll as getCategorias } from "@/lib/categorias";
import { metadados } from "@/lib/seo";

interface Props {
  searchParams: { categoria?: string; funcao?: string };
}

const carregar = cache(async () => {
  const [projetos, categorias] = await Promise.all([getProjetos(), getCategorias()]);
  const publicados = projetos.filter((p) => p.publicado);
  return {
    publicados,
    categorias: categorias
      .map((c) => ({ ...c, total: publicados.filter((p) => p.categorias.includes(c.id)).length }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total),
  };
});

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { publicados, categorias } = await carregar();
  const categoria = categorias.find((c) => c.slug === searchParams.categoria);
  const lista = categoria ? publicados.filter((p) => p.categorias.includes(categoria.id)) : publicados;
  const exemplos = lista.slice(0, 3).map((p) => p.titulo).join(", ");
  return metadados({
    titulo: categoria ? `${categoria.nome}: projetos` : "Projetos",
    descricao: categoria
      ? `Projetos audiovisuais de João Vitor Rodrigues em ${categoria.nome.toLowerCase()}: ${exemplos}.`
      : `Curtas, documentários e videoclipes em que João Vitor Rodrigues trabalhou, como ${exemplos}.`,
    caminho: categoria ? `/projetos?categoria=${categoria.slug}` : "/projetos",
    imagem: lista[0]?.thumb,
  });
}

export default async function ProjetosPage({ searchParams }: Props) {
  const { publicados, categorias } = await carregar();
  const categoria = categorias.find((c) => c.slug === searchParams.categoria);
  const funcao = searchParams.funcao;

  const projetos = publicados.filter(
    (p) =>
      (!categoria || p.categorias.includes(categoria.id)) && (!funcao || p.funcaoRealizada === funcao)
  );

  return (
    <>
      <Nav />
      <main id="conteudo" className="max-w-6xl mx-auto px-5 sm:px-6 pt-10 sm:pt-16">
        <h1 className="font-display text-4xl sm:text-5xl tracking-tight">{funcao ?? "Projetos"}</h1>

        <div className="mt-8 mb-10">
          {funcao ? (
            <LinkSuave href="/projetos" tipo="filtro" className="inline-block py-2 text-purple-700 underline underline-offset-4">
              Ver todas as funções
            </LinkSuave>
          ) : (
            <CategoryFilter categorias={categorias} atual={categoria?.slug} total={publicados.length} />
          )}
        </div>

        {projetos.length > 0 ? (
          <ProjectGrid projetos={projetos} />
        ) : (
          <p className="py-24 text-center text-[#6B7280]">
            Nenhum projeto aqui ainda.{" "}
            <LinkSuave href="/projetos" className="text-purple-700 underline underline-offset-4">
              Ver todos os projetos
            </LinkSuave>
          </p>
        )}
      </main>
      <Footer />
    </>
  );
}
