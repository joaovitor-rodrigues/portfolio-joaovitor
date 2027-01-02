import type { Metadata } from "next";
import { cache } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProjectCard from "@/components/ProjectCard";
import Mostruario from "@/components/Mostruario";
import Reconhecimento from "@/components/Reconhecimento";
import SmartImage from "@/components/SmartImage";
import DadosEstruturados from "@/components/DadosEstruturados";
import LinkSuave from "@/components/transicoes/LinkSuave";
import { BOTAO_PRINCIPAL, BOTAO_SECUNDARIO, LINK, PAGINA } from "@/components/estilos";
import { getAll as getProjetos } from "@/lib/projetos";
import { getAll as getCategorias } from "@/lib/categorias";
import { get as getContato } from "@/lib/contato";
import { get } from "@/lib/site";
import { NOME, SITE_URL, fichaCurta, metadados, resumir } from "@/lib/seo";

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
        <div className={PAGINA}>
          <h1 className="tipo-aberto abrir-titulo pt-6 sm:pt-8 text-[2.125rem] sm:text-[clamp(3rem,5.5vw,5rem)] leading-[0.98]">
            {titulo.map((linha, i) => (
              <span key={i} className="block">
                {linha}{" "}
              </span>
            ))}
          </h1>

          <div className="mt-7 lg:mt-9 grid gap-8 lg:gap-x-10 lg:gap-y-0 lg:grid-cols-12 lg:grid-rows-[1fr_auto]">
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="text-lg leading-relaxed">{site.heroSubtitulo}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkSuave href="/projetos" className={BOTAO_PRINCIPAL}>
                  {site.heroCta1Label}
                </LinkSuave>
                <LinkSuave href="/sobre" className={BOTAO_SECUNDARIO}>
                  {site.heroCta2Label}
                </LinkSuave>
              </div>
            </div>

            {principal && (
              <>
                {/* O quadro encosta na borda esquerda da tela; no celular, nas duas */}
                <LinkSuave
                  href={`/projetos/${principal.slug}`}
                  capa={principal.slug}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="sangrar group block -mx-5 sm:-mx-6 lg:mr-0 lg:col-span-8 lg:col-start-1 lg:row-start-1 lg:row-span-2"
                >
                  <div data-capa={principal.slug} className="abrir-quadro relative aspect-video overflow-hidden bg-quadro">
                    {principal.thumb && (
                      <SmartImage
                        src={principal.thumb}
                        alt=""
                        widths={[800, 1200, 2000]}
                        sizes="(min-width: 1024px) 70vw, 100vw"
                        priority
                        className="w-full h-full object-cover transition duration-700 ease-out group-hover:scale-[1.02]"
                      />
                    )}
                  </div>
                </LinkSuave>
                <div className="-mt-3 lg:mt-0 lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:self-end">
                  <h2 className="tipo-aberto text-2xl leading-[1.08] text-balance">
                    <LinkSuave
                      href={`/projetos/${principal.slug}`}
                      capa={principal.slug}
                      className="hover:text-destaque transition-colors"
                    >
                      {principal.titulo}
                    </LinkSuave>
                  </h2>
                  <p className="mt-2 font-medium">{principal.funcaoRealizada}</p>
                  <p className="text-suave">{fichaCurta(principal)}</p>
                </div>
              </>
            )}
          </div>

          {outros.length > 0 && (
            <section aria-label="Outros projetos em destaque" className="mt-16 sm:mt-20 grid sm:grid-cols-2 gap-x-5 lg:gap-x-6 gap-y-10">
              {outros.map((p) => (
                <ProjectCard key={p.slug} projeto={p} areas={categorias} titulo="h2" />
              ))}
            </section>
          )}
          <p className="mt-10">
            <LinkSuave href="/projetos" className={`inline-block py-2 text-lg font-semibold ${LINK}`}>
              Ver todos os {publicados.length} projetos
            </LinkSuave>
          </p>
        </div>

        <Reconhecimento projetos={publicados} />

        {areas.length > 0 && (
          <section className="mt-24 sm:mt-36">
            <h2 className={`${PAGINA} tipo-aberto text-3xl sm:text-5xl leading-none`}>Áreas de atuação</h2>
            <div className="mt-8 sm:mt-10">
              <Mostruario areas={areas} />
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
