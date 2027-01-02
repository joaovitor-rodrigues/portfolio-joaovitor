import type { Metadata } from "next";
import { cache } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SmartImage from "@/components/SmartImage";
import { get } from "@/lib/sobre";
import { applyCropStyles } from "@/lib/fotoCrop";
import { NOME, metadados, resumir } from "@/lib/seo";
import { PAGINA } from "@/components/estilos";

const getSobre = cache(get);

export async function generateMetadata(): Promise<Metadata> {
  const sobre = await getSobre();
  return metadados({
    titulo: "Sobre",
    descricao: resumir(sobre.paragrafos[0] ?? `Conheça ${NOME}, produtor e realizador audiovisual.`),
    caminho: "/sobre",
    imagem: sobre.fotoUrl,
    tipo: "profile",
  });
}

export default async function SobrePage() {
  const sobre = await getSobre();
  const { imgStyle } = applyCropStyles(sobre.fotoCrop ?? { x: 50, y: 50, scale: 1 });

  return (
    <>
      <Nav />
      <main id="conteudo" className={`${PAGINA} pt-8 sm:pt-12`}>
        <h1 className="tipo-aberto text-[2.5rem] sm:text-7xl leading-none">
          {sobre.mostrarBio ? sobre.titulo : "Sobre"}
        </h1>

        <div className="mt-8 sm:mt-12 grid gap-10 lg:grid-cols-12 lg:gap-14 items-start">
          {(sobre.mostrarFoto || sobre.mostrarStats) && (
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              {sobre.mostrarFoto && sobre.fotoUrl && (
                <div className="sangrar relative -mx-5 sm:-mx-6 lg:mr-0 aspect-[4/5] bg-quadro overflow-hidden">
                  <SmartImage
                    src={sobre.fotoUrl}
                    alt={NOME}
                    widths={[800, 1200, 2000]}
                    // Foto deitada recortada em pé: precisa ser mais larga que o quadro
                    sizes="(min-width: 1024px) 1300px, 200vw"
                    priority
                    className="transition-opacity duration-500"
                    style={imgStyle}
                  />
                </div>
              )}

              {sobre.mostrarStats && (
                <dl className="grid grid-cols-3 gap-4 mt-6">
                  {sobre.stats.map((s) => (
                    <div key={s.label} className="flex flex-col-reverse justify-end">
                      <dt className="text-suave">{s.label}</dt>
                      <dd className="tipo-aberto text-3xl">{s.valor}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}

          <div className="lg:col-span-7">
            {sobre.mostrarBio && (
              <div className="space-y-5 text-lg sm:text-xl leading-relaxed max-w-[62ch]">
                {sobre.paragrafos.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {sobre.mostrarHabilidades && sobre.habilidades.length > 0 && (
              <section className="mt-16">
                <h2 className="tipo-aberto text-2xl sm:text-3xl leading-none">O que eu faço</h2>
                <ul className="mt-6 grid sm:grid-cols-2 gap-2">
                  {sobre.habilidades.map((h) => (
                    <li key={h} className="tipo-estreito text-xl leading-tight font-medium bg-quadro px-4 py-3.5">
                      {h}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
