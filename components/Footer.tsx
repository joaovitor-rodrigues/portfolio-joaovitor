import { get as getContato } from "@/lib/contato";
import { TIPOS_LINK } from "@/lib/contatoIcons";
import LinkSuave from "@/components/transicoes/LinkSuave";
import { PAGINA } from "@/components/estilos";

interface Props {
  /** Convite para conversar. Fica de fora das páginas de contato, onde seria repetido. */
  convite?: boolean;
}

export default async function Footer({ convite = true }: Props) {
  const contato = await getContato();
  const email = contato.links.find((l) => l.tipo === "email");
  const redes = contato.links.filter((l) => l.tipo !== "email");

  return (
    <footer className="mt-24 sm:mt-36 bg-[#2A18D6] text-white">
      <div className={PAGINA}>
        {convite && (
          <div className="pt-16 sm:pt-24 pb-14 sm:pb-20">
            <h2 className="tipo-aberto text-[2.5rem] sm:text-7xl lg:text-[5.5rem] leading-[0.95] text-balance">
              Tem um filme para rodar?
            </h2>
            <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              <LinkSuave
                href="/contato"
                className="px-7 py-3.5 rounded-full bg-white text-[#2A18D6] font-semibold hover:bg-[#0C0C0D] hover:text-white transition-colors"
              >
                Enviar mensagem
              </LinkSuave>
              {email && (
                <a
                  href={email.url}
                  className="text-lg underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors"
                >
                  {email.label}
                </a>
              )}
            </div>
          </div>
        )}
        <div className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} João Vitor Rodrigues, Porto Alegre, RS</p>
          {redes.length > 0 && (
            <ul className="flex flex-wrap gap-x-7 gap-y-2">
              {redes.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="inline-block py-1 font-medium underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors"
                  >
                    {TIPOS_LINK.find((t) => t.value === link.tipo)?.label ?? link.tipo}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
