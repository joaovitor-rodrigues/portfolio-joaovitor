"use client";

import { usePathname } from "next/navigation";
import LinkSuave from "@/components/transicoes/LinkSuave";
import { PAGINA } from "@/components/estilos";

const links = [
  { href: "/projetos", label: "Projetos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="cabecalho sticky top-0 z-40 bg-fundo">
      <div className={`${PAGINA} h-16 sm:h-[4.5rem] flex items-center justify-between gap-4`}>
        <LinkSuave
          href="/"
          className="tipo-aberto text-[0.9375rem] sm:text-lg whitespace-nowrap hover:text-destaque transition-colors"
        >
          João Vitor<span className="hidden sm:inline"> Rodrigues</span>
        </LinkSuave>
        <nav aria-label="Principal" className="flex items-center gap-5 sm:gap-8">
          {links.map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <LinkSuave
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-3 font-medium transition-colors ${
                  isActive ? "text-destaque" : "hover:text-destaque"
                }`}
              >
                {link.label}
                {isActive && <span className="nav-marca absolute inset-x-0 bottom-2 h-[3px] bg-destaque" />}
              </LinkSuave>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
