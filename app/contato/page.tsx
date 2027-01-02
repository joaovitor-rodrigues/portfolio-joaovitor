import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ContatoForm from "@/components/ContatoForm";
import { get } from "@/lib/contato";
import { ContatoIcon } from "@/lib/contatoIcons";
import { metadados } from "@/lib/seo";

export const metadata: Metadata = metadados({
  titulo: "Contato",
  descricao:
    "Fale com João Vitor Rodrigues sobre a produção do seu curta, documentário ou videoclipe em Porto Alegre e no RS.",
  caminho: "/contato",
});

export default async function ContatoPage() {
  const contato = await get();

  return (
    <>
      <Nav />
      <main id="conteudo" className="max-w-6xl mx-auto px-5 sm:px-6 pt-10 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h1 className="font-display text-4xl sm:text-5xl tracking-tight">Contato</h1>
            <p className="mt-5 text-lg leading-relaxed text-[#4B5563]">{contato.intro}</p>

            {contato.links.length > 0 && (
              <ul className="mt-8 space-y-2">
                {contato.links.map((link) => {
                  const externo = link.tipo !== "email";
                  return (
                    <li key={link.id}>
                      <a
                        href={link.url}
                        target={externo ? "_blank" : undefined}
                        rel={externo ? "noopener noreferrer me" : undefined}
                        className="group inline-flex items-center gap-3 py-2 text-[#374151] hover:text-purple-700 transition-colors"
                      >
                        <ContatoIcon tipo={link.tipo} className="w-5 h-5 text-purple-600 flex-shrink-0" />
                        <span className="underline underline-offset-4 decoration-[#D1D5DB] group-hover:decoration-purple-700 transition-colors">
                          {link.label}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <section className="lg:col-span-7" aria-labelledby="titulo-formulario">
            <h2 id="titulo-formulario" className="font-display text-2xl tracking-tight mb-6">
              Enviar mensagem
            </h2>
            <ContatoForm formspreeId={contato.formspreeId} email={contato.links.find((l) => l.tipo === "email")} />
          </section>
        </div>
      </main>
      <Footer convite={false} />
    </>
  );
}
