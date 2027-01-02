import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { cache } from "react";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProjectCard from "@/components/ProjectCard";
import DadosEstruturados from "@/components/DadosEstruturados";
import Gelatina from "@/components/Gelatina";
import Louro from "@/components/Louro";
import { detalhePremio } from "@/components/Reconhecimento";
import { BOTAO_PRINCIPAL, LINK, PAGINA } from "@/components/estilos";
import LinkSuave from "@/components/transicoes/LinkSuave";
import Capa from "@/components/projeto/Capa";
import Creditos from "@/components/projeto/Creditos";
import Galeria from "@/components/projeto/Galeria";
import Video from "@/components/projeto/Video";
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

export const viewport: Viewport = { themeColor: "#0C0C0D" };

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

  const posicao = publicados.findIndex((p) => p.slug === params.slug);
  if (posicao < 0) notFound();
  const projeto = publicados[posicao];

  const areas = categorias.filter((c) => projeto.categorias.includes(c.id));
  const fotos = (projeto.galeria ?? []).filter(Boolean);
  const premios = projeto.mostrarPremios ? projeto.premios : [];
  const festivais = projeto.mostrarFestivais ? projeto.festivais : [];
  // Os dois seguintes na ordem do site, voltando ao começo depois do último
  const seguintes = [1, 2]
    .map((n) => publicados[(posicao + n) % publicados.length])
    .filter((p, i, lista) => p.slug !== projeto.slug && lista.indexOf(p) === i);

  const ficha: [string, ReactNode][] = [
    ["Formato", projeto.formato?.join(", ")],
    ["Ano", projeto.ano],
    ["Duração", projeto.duracao],
    ["Gênero", projeto.genero],
    [
      areas.length > 1 ? "Áreas" : "Área",
      areas.length > 0 && (
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {areas.map((a) => (
            <LinkSuave key={a.id} href={`/projetos?categoria=${a.slug}`} className={`inline-flex items-center gap-2 ${LINK}`}>
              <Gelatina cor={a.cor} />
              {a.nome}
            </LinkSuave>
          ))}
        </span>
      ),
    ],
    [
      "Veja também",
      (projeto.letterboxdUrl || projeto.imdbUrl) && (
        <span className="flex gap-4">
          {projeto.letterboxdUrl && <Externo href={projeto.letterboxdUrl}>Letterboxd</Externo>}
          {projeto.imdbUrl && <Externo href={projeto.imdbUrl}>IMDb</Externo>}
        </span>
      ),
    ],
  ];

  return (
    <>
      <DadosEstruturados dados={dadosDoProjeto(projeto)} />
      <Nav />
      <main id="conteudo" data-sala-escura className={`${PAGINA} pt-3 sm:pt-5`}>
        <nav aria-label="Você está em">
          <LinkSuave href="/projetos" capa={projeto.slug} className={`inline-block py-2 text-suave ${LINK}`}>
            Todos os projetos
          </LinkSuave>
        </nav>

        <div className="mt-3 mb-7 sm:mb-9 sm:flex sm:items-end sm:justify-between sm:gap-10">
          <div>
            <h1 className="tipo-aberto text-[2.25rem] sm:text-6xl lg:text-7xl leading-[0.98] text-balance">{projeto.titulo}</h1>
            {projeto.funcaoRealizada && (
              <p className="mt-4 text-xl font-semibold text-destaque">{projeto.funcaoRealizada}</p>
            )}
          </div>
          {projeto.videoUrl && (
            <a href="#video" className={`mt-6 sm:mt-0 flex-shrink-0 ${BOTAO_PRINCIPAL}`}>
              Assistir
            </a>
          )}
        </div>

        {projeto.thumb && (
          <div className="-mx-5 sm:mx-0">
            <Capa slug={projeto.slug} src={projeto.thumb} titulo={projeto.titulo} />
          </div>
        )}

        <div className="mt-10 sm:mt-14 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            {projeto.sinopse && (
              <p className="text-xl sm:text-2xl leading-relaxed sm:leading-relaxed whitespace-pre-line">{projeto.sinopse}</p>
            )}
            {projeto.descricaoLonga?.trim() && (
              <p className="text-lg leading-relaxed text-suave whitespace-pre-line">{projeto.descricaoLonga}</p>
            )}
          </div>
          <dl className="lg:col-span-4 lg:col-start-9 space-y-2.5">
            {ficha
              .filter(([, valor]) => valor)
              .map(([rotulo, valor]) => (
                <div key={rotulo} className="grid grid-cols-[7.5rem_1fr] gap-3">
                  <dt className="text-suave">{rotulo}</dt>
                  <dd className="font-medium">{valor}</dd>
                </div>
              ))}
          </dl>
        </div>

        <div className="space-y-20 sm:space-y-28 mt-16 sm:mt-24">
          {projeto.videoUrl && (
            <section id="video" aria-label="Vídeo" className="scroll-mt-24 -mx-5 sm:mx-0">
              <Video url={projeto.videoUrl} titulo={projeto.titulo} />
            </section>
          )}

          {premios.length + festivais.length > 0 && (
            <section>
              <h2 className={TITULO}>
                {premios.length === 0 ? "Festivais" : festivais.length === 0 ? "Prêmios" : "Prêmios e festivais"}
              </h2>
              {premios.length > 0 && (
                <ul
                  className={`mt-10 grid sm:grid-cols-2 gap-y-10 ${premios.length === 4 ? "xl:grid-cols-4" : "lg:grid-cols-3"}`}
                >
                  {premios.map((p) => (
                    <li key={p.id}>
                      <Louro nome={p.nome} detalhe={detalhePremio(projeto, p)} />
                    </li>
                  ))}
                </ul>
              )}
              {festivais.length > 0 && (
                <ul className="mt-10 grid md:grid-cols-2 gap-x-12 gap-y-6">
                  {festivais.map((f) => (
                    <li key={f.id}>
                      <p className="text-lg font-semibold leading-snug">{f.nome}</p>
                      <p className="text-suave">{[f.resultado, f.edicao, f.cidade, f.pais].filter(Boolean).join(", ")}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {fotos.length > 0 && (
            <section>
              <h2 className={`${TITULO} mb-8`}>Fotos</h2>
              <Galeria fotos={fotos} titulo={projeto.titulo} />
            </section>
          )}

          <Creditos projeto={projeto} funcoes={funcoes} departamentos={departamentos} pessoas={pessoas} />

          {seguintes.length > 0 && (
            <section>
              <h2 className={`${TITULO} mb-8`}>Continue vendo</h2>
              <div className="grid sm:grid-cols-2 gap-x-5 lg:gap-x-6 gap-y-10">
                {seguintes.map((p) => (
                  <ProjectCard key={p.slug} projeto={p} areas={categorias} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

const TITULO = "tipo-aberto text-3xl sm:text-4xl leading-none";

function Externo({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {children}
    </a>
  );
}
