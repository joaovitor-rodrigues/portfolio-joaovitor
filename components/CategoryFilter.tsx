import type { CSSProperties } from "react";
import type { Categoria } from "@/lib/categorias";
import { gelatina } from "@/lib/cor";
import LinkSuave from "@/components/transicoes/LinkSuave";

interface Props {
  categorias: (Categoria & { total: number })[];
  atual?: string;
  total: number;
}

export default function CategoryFilter({ categorias, atual, total }: Props) {
  const opcoes = [
    { href: "/projetos", nome: "Todos", total, ativa: !atual, cor: "var(--texto)", texto: "var(--fundo)", amostra: false },
    ...categorias.map((c) => ({
      href: `/projetos?categoria=${c.slug}`,
      nome: c.nome,
      total: c.total,
      ativa: c.slug === atual,
      cor: gelatina(c.cor),
      texto: "var(--texto)",
      amostra: true,
    })),
  ];

  return (
    <nav aria-label="Filtrar por área">
      <ul className="flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <li key={o.href}>
            <LinkSuave
              href={o.href}
              tipo="filtro"
              aria-current={o.ativa ? "true" : undefined}
              style={{ "--gel": o.cor, "--sobre-gel": o.texto } as CSSProperties}
              className={`inline-flex items-baseline gap-2 px-4 py-2 rounded-full font-semibold border-[1.5px] transition-colors hover:bg-[var(--gel)] hover:border-[var(--gel)] hover:text-[var(--sobre-gel)] ${
                o.ativa ? "bg-[var(--gel)] border-[var(--gel)] text-[var(--sobre-gel)]" : "border-linha"
              }`}
            >
              {o.amostra && (
                <span
                  aria-hidden="true"
                  className="self-center w-2.5 h-3.5"
                  style={{ backgroundColor: o.ativa ? "currentColor" : o.cor }}
                />
              )}
              {o.nome}
              <span className="tabular-nums font-normal">{o.total}</span>
            </LinkSuave>
          </li>
        ))}
      </ul>
    </nav>
  );
}
