import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import DadosEstruturados from "@/components/DadosEstruturados";
import LinkSuave from "@/components/transicoes/LinkSuave";
import Detalhes from "@/components/projeto/Detalhes";
import { getAll as getProjetos } from "@/lib/projetos";
import type { Projeto } from "@/lib/projetos";
import { getAll as getCategorias } from "@/lib/categorias";
import { getAll as getFuncoes } from "@/lib/funcoes";
import { getAll as getDepartamentos } from "@/lib/departamentos";
import { getAll as getPessoas } from "@/lib/pessoas";
import { resolveImageUrl } from "@/lib/gdrive";
import { NOME, SITE_URL, absoluta, descricaoProjeto, metadados } from "@/lib/seo";

interface Props {
  params: { slug: string };
}

const getPublicados = cache(async () => (await getProjetos()).filter((p) => p.publicado));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const projeto = (await getPublicados()).find((p) => p.slug === params.slug);
  if (!projeto) return { title: "Projeto não encontrado" };
  return metadados({
    titulo: `${projeto.titulo} (${projeto.ano})`,
    descricao: descricaoProjeto(projeto),
    caminho: `/projetos/${projeto.slug}`,
    imagem: projeto.thumb,
    tipo: "video.movie",
  });
}

function dadosDoProjeto(p: Projeto) {
  const url = absoluta(`/projetos/${p.slug}`);
  const minutos = p.duracao?.match(/^(\d+)\s*min/)?.[1];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Movie",
        name: p.titulo,
        url,
        description: p.sinopse || undefined,
        image: p.thumb ? absoluta(resolveImageUrl(p.thumb, 1200)) : undefined,
        datePublished: String(p.ano),
        genre: p.genero ? p.genero.split(/,\s*/) : undefined,
        duration: minutos ? `PT${minutos}M` : undefined,
        inLanguage: "pt-BR",
        actor: p.mostrarElenco
          ? p.elenco.filter((m) => m.ator?.trim()).map((m) => ({ "@type": "Person", name: m.ator }))
          : undefined,
        contributor: {
          "@type": "Role",
          roleName: p.funcaoRealizada,
          contributor: { "@type": "Person", name: NOME, url: SITE_URL },
        },
        award: p.mostrarPremios ? p.premios.map((x) => [x.nome, x.ano].filter(Boolean).join(", ")) : undefined,
        sameAs: [p.imdbUrl, p.letterboxdUrl].filter(Boolean),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Projetos", item: absoluta("/projetos") },
          { "@type": "ListItem", position: 2, name: p.titulo, item: url },
        ],
      },
    ],
  };
}

export default async function ProjetoPage({ params }: Props) {
  const [publicados, categorias, funcoes, departamentos, pessoas] = await Promise.all([
    getPublicados(),
    getCategorias(),
    getFuncoes(),
    getDepartamentos(),
    getPessoas(),
  ]);

  const projeto = publicados.find((p) => p.slug === params.slug);
  if (!projeto) notFound();

  return (
    <>
      <DadosEstruturados dados={dadosDoProjeto(projeto)} />
      <Nav />
      <main id="conteudo" className="max-w-5xl mx-auto px-6 py-16">
        <nav aria-label="Você está em" className="mb-8 text-sm text-[#9CA3AF]">
          <LinkSuave href="/projetos" capa={projeto.slug} className="hover:text-purple-600 transition-colors">
            Projetos
          </LinkSuave>
          <span className="mx-2">/</span>
          <span className="text-[#111118]">{projeto.titulo}</span>
        </nav>

        <Detalhes
          projeto={projeto}
          categorias={categorias}
          funcoes={funcoes}
          departamentos={departamentos}
          pessoas={pessoas}
        />
      </main>
      <Footer />
    </>
  );
}
