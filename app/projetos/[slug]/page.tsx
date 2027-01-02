import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cache } from "react";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProjectCard from "@/components/ProjectCard";
import DadosEstruturados from "@/components/DadosEstruturados";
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
            <LinkSuave
              key={a.id}
              href={`/projetos?categoria=${a.slug}`}
              className="inline-flex items-center gap-2 underline underline-offset-4 decoration-[#D1D5DB] hover:text-purple-700 hover:decoration-purple-700 transition-colors"
            >
              <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: a.cor }} />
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
      <main id="conteudo" className="max-w-6xl mx-auto px-5 sm:px-6 pt-6 sm:pt-10">
        <nav aria-label="Você está em" className="text-sm">
          <LinkSuave
            href="/projetos"
            capa={projeto.slug}
            className="inline-block py-2 text-[#6B7280] hover:text-purple-700 underline underline-offset-4 decoration-[#D1D5DB] transition-colors"
          >
            Todos os projetos
          </LinkSuave>
        </nav>

        <div className="mt-2 mb-7 sm:mb-8 sm:flex sm:items-end sm:justify-between sm:gap-8">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] tracking-tight text-balance">{projeto.titulo}</h1>
            {projeto.funcaoRealizada && (
              <p className="mt-3 text-lg font-medium text-purple-700">{projeto.funcaoRealizada}</p>
            )}
          </div>
          {projeto.videoUrl && (
            <a
              href="#video"
              className="mt-5 sm:mt-0 inline-block flex-shrink-0 px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors"
            >
              Assistir
            </a>
          )}
        </div>

        {projeto.thumb && <Capa slug={projeto.slug} src={projeto.thumb} titulo={projeto.titulo} />}

        <div className="mt-10 sm:mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            {projeto.sinopse && (
              <p className="text-xl leading-relaxed text-[#1F2937] whitespace-pre-line">{projeto.sinopse}</p>
            )}
            {projeto.descricaoLonga?.trim() && (
              <p className="leading-relaxed text-[#4B5563] whitespace-pre-line">{projeto.descricaoLonga}</p>
            )}
          </div>
          <dl className="lg:col-span-4 lg:col-start-9 text-sm">
            {ficha
              .filter(([, valor]) => valor)
              .map(([rotulo, valor]) => (
                <div key={rotulo} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5 border-b border-[#E5E7EB]">
                  <dt className="text-[#6B7280]">{rotulo}</dt>
                  <dd className="text-[#111118]">{valor}</dd>
                </div>
              ))}
          </dl>
        </div>

        <div className="space-y-20 sm:space-y-24 mt-16 sm:mt-20">
          {projeto.videoUrl && (
            <section id="video" aria-label="Vídeo" className="scroll-mt-24">
              <Video url={projeto.videoUrl} titulo={projeto.titulo} />
            </section>
          )}

          {premios.length + festivais.length > 0 && (
            <section>
              <h2 className="font-display text-2xl sm:text-3xl tracking-tight">
                {premios.length === 0 ? "Festivais" : festivais.length === 0 ? "Prêmios" : "Prêmios e festivais"}
              </h2>
              {premios.length > 0 && (
                <ul className="mt-6 grid sm:grid-cols-2 gap-3">
                  {premios.map((p) => {
                    const festival = festivais.find((f) => f.id === p.festivalId)?.nome;
                    return (
                      <li key={p.id} className="p-5 rounded-lg bg-[#FEF3C7] text-[#78350F]">
                        <p className="font-display text-lg leading-snug">{p.nome}</p>
                        <p className="mt-1 text-sm">{[p.categoria, festival, p.ano].filter(Boolean).join(", ")}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
              {festivais.length > 0 && (
                <ul className="mt-6 border-t border-[#E5E7EB]">
                  {festivais.map((f) => (
                    <li key={f.id} className="sm:flex items-baseline justify-between gap-6 py-3.5 border-b border-[#E5E7EB]">
                      <p>
                        <span className="font-medium">{f.nome}</span>
                        <span className="text-sm text-[#6B7280]">
                          {[f.edicao, f.cidade, f.pais].filter(Boolean).map((t) => `, ${t}`).join("")}
                        </span>
                      </p>
                      {f.resultado && <p className="text-sm text-purple-700 sm:text-right">{f.resultado}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {fotos.length > 0 && (
            <section>
              <h2 className="mb-6 font-display text-2xl sm:text-3xl tracking-tight">Fotos</h2>
              <Galeria fotos={fotos} titulo={projeto.titulo} />
            </section>
          )}

          <Creditos projeto={projeto} funcoes={funcoes} departamentos={departamentos} pessoas={pessoas} />

          {seguintes.length > 0 && (
            <section>
              <h2 className="mb-6 font-display text-2xl sm:text-3xl tracking-tight">Continue vendo</h2>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-10">
                {seguintes.map((p) => (
                  <ProjectCard key={p.slug} projeto={p} sizes="(min-width: 1152px) 540px, (min-width: 640px) 50vw, 100vw" />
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

function Externo({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4 decoration-[#D1D5DB] hover:text-purple-700 hover:decoration-purple-700 transition-colors"
    >
      {children}
    </a>
  );
}
