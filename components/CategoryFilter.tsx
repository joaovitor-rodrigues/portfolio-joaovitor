"use client";

import LinkSuave from "@/components/transicoes/LinkSuave";
import { useSearchParams } from "next/navigation";
import { Categoria } from "@/lib/categorias";

interface Props {
  categorias: Categoria[];
}

export default function CategoryFilter({ categorias }: Props) {
  const searchParams = useSearchParams();
  const current = searchParams.get("categoria");

  return (
    <div className="flex flex-wrap gap-2">
      <LinkSuave
        href="/projetos"
        tipo="filtro"
        aria-current={!current ? "true" : undefined}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
          !current
            ? "bg-purple-600 text-white"
            : "bg-[#F8F8FA] text-[#374151] border border-[#E5E7EB] hover:border-purple-300 hover:text-purple-600"
        }`}
      >
        Todos
      </LinkSuave>
      {categorias.map((cat) => (
        <LinkSuave
          key={cat.id}
          href={`/projetos?categoria=${cat.slug}`}
          tipo="filtro"
          aria-current={current === cat.slug ? "true" : undefined}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            current === cat.slug
              ? "text-white"
              : "bg-[#F8F8FA] text-[#374151] border border-[#E5E7EB] hover:border-purple-300 hover:text-purple-600"
          }`}
          style={current === cat.slug ? { backgroundColor: cat.cor } : {}}
        >
          {cat.nome}
        </LinkSuave>
      ))}
    </div>
  );
}
