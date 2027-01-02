import type { Metadata } from "next";
import { Suspense, cache } from "react";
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
  let projetos = publicados;

  if (searchParams.categoria) {
    const cat = categorias.find((c) => c.slug === searchParams.categoria);
    if (cat) projetos = projetos.filter((p) => p.categorias.includes(cat.id));
  }

  if (searchParams.funcao) {
    projetos = projetos.filter((p) => p.funcaoRealizada === searchParams.funcao);
  }

  const currentCat = searchParams.categoria
    ? categorias.find((c) => c.slug === searchParams.categoria)
    : null;

  const titulo = searchParams.funcao
    ? searchParams.funcao
    : currentCat
    ? currentCat.nome
    : "Projetos";

  return (
    <>
      <Nav />
      <main id="conteudo" className="max-w-6xl mx-auto px-6 py-16">
        <div className="mb-10">
          <h1 className="font-display text-4xl font-normal text-[#111118]">{titulo}</h1>
          {(searchParams.funcao || searchParams.categoria) && (
            <p className="mt-2 text-[#6B7280]">
              {projetos.length} {projetos.length === 1 ? "projeto" : "projetos"}
            </p>
          )}
        </div>

        {!searchParams.funcao && (
          <div className="mb-8">
            <Suspense fallback={null}>
              <CategoryFilter categorias={categorias} />
            </Suspense>
          </div>
        )}

        {searchParams.funcao && (
          <div className="mb-8">
            <LinkSuave
              href="/projetos"
              tipo="filtro"
              className="inline-flex items-center gap-2 text-sm text-[#6B7280] hover:text-purple-600 transition-colors border border-[#E5E7EB] px-3 py-1.5 rounded-full"
            >
              ← Todas as funções
            </LinkSuave>
          </div>
        )}

        {projetos.length > 0 ? (
          <ProjectGrid projetos={projetos} categorias={categorias} />
        ) : (
          <div className="text-center py-24 text-[#9CA3AF]">
            <p className="text-lg">Nenhum projeto encontrado.</p>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
