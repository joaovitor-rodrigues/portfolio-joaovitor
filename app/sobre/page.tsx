import type { Metadata } from "next";
import { cache } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SmartImage from "@/components/SmartImage";
import { get } from "@/lib/sobre";
import { applyCropStyles } from "@/lib/fotoCrop";
import { NOME, metadados, resumir } from "@/lib/seo";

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
      <main id="conteudo" className="max-w-6xl mx-auto px-5 sm:px-6 pt-10 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <h1 className="font-display text-4xl sm:text-5xl tracking-tight">
              {sobre.mostrarBio ? sobre.titulo : "Sobre"}
            </h1>

            {sobre.mostrarBio && (
              <div className="mt-8 space-y-5 text-lg text-[#374151] leading-relaxed max-w-[65ch]">
                {sobre.paragrafos.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {sobre.mostrarHabilidades && sobre.habilidades.length > 0 && (
              <section className="mt-14">
                <h2 className="font-display text-2xl tracking-tight">O que eu faço</h2>
                <ul className="mt-4 grid sm:grid-cols-2 gap-x-8">
                  {sobre.habilidades.map((h) => (
                    <li key={h} className="py-3 border-t border-[#E5E7EB] text-[#374151]">
                      {h}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {(sobre.mostrarFoto || sobre.mostrarStats) && (
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              {sobre.mostrarFoto && sobre.fotoUrl && (
                <div className="relative aspect-[3/4] bg-[#F0F0F4] rounded-xl overflow-hidden">
                  <SmartImage
                    src={sobre.fotoUrl}
                    alt={NOME}
                    widths={[800, 1200, 2000]}
                    // Foto deitada recortada em pé: precisa ser mais larga que o quadro
                    sizes="(min-width: 1024px) 1200px, 200vw"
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
                      <dt className="text-sm text-[#6B7280]">{s.label}</dt>
                      <dd className="font-display text-3xl text-purple-700">{s.valor}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
