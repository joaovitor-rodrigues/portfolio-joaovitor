import type { Metadata } from "next";
import { cache } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProjectCard from "@/components/ProjectCard";
import Reconhecimento from "@/components/Reconhecimento";
import DadosEstruturados from "@/components/DadosEstruturados";
import LinkSuave from "@/components/transicoes/LinkSuave";
import { getAll as getProjetos } from "@/lib/projetos";
import { getAll as getCategorias } from "@/lib/categorias";
import { get as getContato } from "@/lib/contato";
import { get } from "@/lib/site";
import { NOME, SITE_URL, metadados, resumir } from "@/lib/seo";

const getSite = cache(get);
const getPublicados = cache(async () => (await getProjetos()).filter((p) => p.publicado));

export async function generateMetadata(): Promise<Metadata> {
  const [site, publicados] = await Promise.all([getSite(), getPublicados()]);
  // Uma descrição curta demais desperdiça o espaço no Google; nesse caso vale o texto de abertura
  const descricao = site.metaDescription.length >= 70 ? site.metaDescription : resumir(site.heroSubtitulo);
  return metadados({
    titulo: site.metaTitle,
    tituloCompleto: true,
    descricao,
    caminho: "/",
    imagem: (publicados.find((p) => p.destaque) ?? publicados[0])?.thumb,
  });
}

export default async function Home() {
  const [site, publicados, categorias, contato] = await Promise.all([
    getSite(),
    getPublicados(),
    getCategorias(),
    getContato(),
  ]);
  const [principal, ...outros] = publicados.filter((p) => p.destaque).slice(0, 3);

  const areas = categorias
    .map((c) => ({ ...c, total: publicados.filter((p) => p.categorias.includes(c.id)).length }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const titulo = site.heroTitulo.replace(/\\n/g, "\n").split("\n").map((l) => l.trim());

  return (
    <>
      <DadosEstruturados
        dados={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: NOME,
          url: SITE_URL,
          jobTitle: "Produtor e realizador audiovisual",
          description: site.heroSubtitulo,
          address: { "@type": "PostalAddress", addressLocality: "Porto Alegre", addressRegion: "RS", addressCountry: "BR" },
          sameAs: contato.links.filter((l) => l.url.startsWith("http")).map((l) => l.url),
        }}
      />
      <Nav />
      <main id="conteudo">
        <section className="max-w-6xl mx-auto px-5 sm:px-6 pt-10 sm:pt-16">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <h1 className="lg:col-span-7 font-display text-[2.5rem] sm:text-[3.5rem] leading-[1.05] tracking-tight">
              {titulo.map((linha, i) => (
                <span key={i} className="block">
                  {linha}{" "}
                </span>
              ))}
            </h1>
            <div className="lg:col-span-5">
              <p className="text-[#4B5563] leading-relaxed max-w-xl">{site.heroSubtitulo}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <LinkSuave
                  href="/projetos"
                  className="px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors"
                >
                  {site.heroCta1Label}
                </LinkSuave>
                <LinkSuave
                  href="/sobre"
                  className="px-5 py-3 border border-[#D1D5DB] text-[#374151] hover:border-purple-400 hover:text-purple-700 font-medium rounded-lg transition-colors"
                >
                  {site.heroCta2Label}
                </LinkSuave>
              </div>
            </div>
          </div>
        </section>

        {principal && (
          <section aria-label="Projetos em destaque" className="max-w-6xl mx-auto px-5 sm:px-6 mt-10 sm:mt-12">
            <ProjectCard projeto={principal} variante="principal" titulo="h2" priority />
            {outros.length > 0 && (
              <div className="mt-12 grid sm:grid-cols-2 gap-x-6 gap-y-10">
                {outros.map((p) => (
                  <ProjectCard key={p.slug} projeto={p} titulo="h2" sizes="(min-width: 1152px) 540px, (min-width: 640px) 50vw, 100vw" />
                ))}
              </div>
            )}
            <p className="mt-10">
              <LinkSuave
                href="/projetos"
                className="inline-block py-2 font-medium text-purple-700 underline underline-offset-4 decoration-purple-300 hover:decoration-purple-700 transition-colors"
              >
                Ver todos os {publicados.length} projetos
              </LinkSuave>
            </p>
          </section>
        )}

        <Reconhecimento projetos={publicados} />

        {areas.length > 0 && (
          <section className="max-w-6xl mx-auto px-5 sm:px-6 mt-24 sm:mt-32">
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight">Áreas de atuação</h2>
            <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10">
              {areas.map((area) => (
                <li key={area.id}>
                  <LinkSuave
                    href={`/projetos?categoria=${area.slug}`}
                    style={{ "--area": area.cor } as React.CSSProperties}
                    className="group flex items-baseline justify-between gap-4 py-5 border-t border-[#E5E7EB] hover:border-[var(--area)] transition-colors"
                  >
                    <span className="flex items-baseline gap-3 font-display text-2xl">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full bg-[var(--area)] transition-transform duration-300 group-hover:scale-150"
                      />
                      {area.nome}
                    </span>
                    <span className="text-sm text-[#6B7280] tabular-nums">
                      {area.total} {area.total === 1 ? "projeto" : "projetos"}
                    </span>
                  </LinkSuave>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
