"use client";

import LinkSuave from "@/components/transicoes/LinkSuave";
import { usePathname } from "next/navigation";

const links = [
  { href: "/projetos", label: "Projetos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="cabecalho sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <LinkSuave href="/" className="font-display text-base sm:text-[20px] whitespace-nowrap font-normal text-[#111118] hover:text-purple-600 transition-colors">
          João Vitor Rodrigues
        </LinkSuave>
        <nav aria-label="Principal" className="flex items-center gap-4 sm:gap-8">
          {links.map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <LinkSuave
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`font-sans text-sm transition-colors relative pb-0.5 ${
                  isActive
                    ? "text-purple-600"
                    : "text-[#374151] hover:text-purple-600 hover:after:absolute hover:after:bottom-0 hover:after:left-0 hover:after:right-0 hover:after:h-[2px] hover:after:bg-purple-600 hover:after:rounded-full"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="nav-marca absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-purple-600" />
                )}
              </LinkSuave>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
