import { get as getContato } from "@/lib/contato";
import { TIPOS_LINK } from "@/lib/contatoIcons";
import LinkSuave from "@/components/transicoes/LinkSuave";

interface Props {
  /** Convite para conversar. Fica de fora das páginas de contato, onde seria repetido. */
  convite?: boolean;
}

export default async function Footer({ convite = true }: Props) {
  const contato = await getContato();
  const email = contato.links.find((l) => l.tipo === "email");
  const redes = contato.links.filter((l) => l.tipo !== "email");

  return (
    <footer className="mt-24 sm:mt-32 bg-[#1E1038] text-[#D6CDEB]">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        {convite && (
          <div className="py-16 sm:py-24 grid gap-8 lg:grid-cols-12 lg:items-end">
            <h2 className="lg:col-span-7 font-display text-4xl sm:text-5xl leading-[1.08] tracking-tight text-white text-balance">
              Vamos tirar o seu projeto do papel?
            </h2>
            <div className="lg:col-span-5">
              <p className="leading-relaxed max-w-md">
                Conte o que você quer filmar, quando e onde.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                <LinkSuave
                  href="/contato"
                  className="px-6 py-3 rounded-lg bg-white text-[#1E1038] font-medium hover:bg-purple-200 transition-colors"
                >
                  Enviar mensagem
                </LinkSuave>
                {email && (
                  <a href={email.url} className="underline underline-offset-4 decoration-white/30 hover:decoration-white hover:text-white transition-colors">
                    {email.label}
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
        <div
          className={`py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm ${
            convite ? "border-t border-white/15" : ""
          }`}
        >
          <p>
            © {new Date().getFullYear()} João Vitor Rodrigues, Porto Alegre, RS
          </p>
          {redes.length > 0 && (
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {redes.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="inline-block py-1 hover:text-white transition-colors"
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
