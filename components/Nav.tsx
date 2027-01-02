"use client";

import { usePathname } from "next/navigation";
import LinkSuave from "@/components/transicoes/LinkSuave";

const links = [
  { href: "/projetos", label: "Projetos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="cabecalho sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
        <LinkSuave
          href="/"
          className="font-display text-base min-[400px]:text-lg sm:text-xl whitespace-nowrap hover:text-purple-600 transition-colors"
        >
          <span className="sm:hidden">João Vitor</span>
          <span className="hidden sm:inline">João Vitor Rodrigues</span>
        </LinkSuave>
        <nav aria-label="Principal" className="flex items-center gap-5 sm:gap-8">
          {links.map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <LinkSuave
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-3 text-sm transition-colors ${
                  isActive ? "text-purple-700" : "text-[#374151] hover:text-purple-600"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="nav-marca absolute inset-x-0 bottom-2 h-0.5 rounded-full bg-purple-600" />
                )}
              </LinkSuave>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
