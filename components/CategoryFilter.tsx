import type { Categoria } from "@/lib/categorias";
import LinkSuave from "@/components/transicoes/LinkSuave";

interface Props {
  categorias: (Categoria & { total: number })[];
  atual?: string;
  total: number;
}

export default function CategoryFilter({ categorias, atual, total }: Props) {
  const opcoes = [
    { href: "/projetos", nome: "Todos", total, ativa: !atual, cor: undefined },
    ...categorias.map((c) => ({
      href: `/projetos?categoria=${c.slug}`,
      nome: c.nome,
      total: c.total,
      ativa: c.slug === atual,
      cor: c.cor,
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
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border transition-colors ${
                o.ativa
                  ? "bg-purple-600 border-purple-600 text-white"
                  : "border-[#D1D5DB] text-[#374151] hover:border-purple-400 hover:text-purple-700"
              }`}
            >
              {o.cor && (
                <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: o.ativa ? "#fff" : o.cor }} />
              )}
              {o.nome}
              <span className={`tabular-nums font-normal ${o.ativa ? "text-white/80" : "text-[#6B7280]"}`}>{o.total}</span>
            </LinkSuave>
          </li>
        ))}
      </ul>
    </nav>
  );
}
