import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ContatoForm from "@/components/ContatoForm";
import { get } from "@/lib/contato";
import { ContatoIcon } from "@/lib/contatoIcons";
import { metadados } from "@/lib/seo";
import { LINK, PAGINA } from "@/components/estilos";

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
      <main id="conteudo" className={`${PAGINA} pt-8 sm:pt-12`}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h1 className="tipo-aberto text-[2.5rem] sm:text-7xl leading-none">Contato</h1>
            <p className="mt-6 text-xl leading-relaxed">{contato.intro}</p>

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
                        className="inline-flex items-center gap-3 py-2 text-lg hover:text-destaque transition-colors"
                      >
                        <ContatoIcon tipo={link.tipo} className="w-5 h-5 text-destaque flex-shrink-0" />
                        <span className={LINK}>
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
            <h2 id="titulo-formulario" className="tipo-aberto text-2xl sm:text-3xl leading-none mb-7">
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
