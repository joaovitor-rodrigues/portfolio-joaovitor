import type { CSSProperties } from "react";
import type { Categoria } from "@/lib/categorias";
import { gelatina } from "@/lib/cor";
import LinkSuave from "@/components/transicoes/LinkSuave";

/** Áreas de atuação como um mostruário de gelatinas: cada tira leva aos projetos daquela área. */
export default function Mostruario({ areas }: { areas: (Categoria & { total: number })[] }) {
  return (
    <ul className="mostruario flex flex-col lg:flex-row isolate">
      {areas.map((area) => (
        <li key={area.id} className="-mt-3 first:mt-0 lg:mt-0">
          <LinkSuave
            href={`/projetos?categoria=${area.slug}`}
            style={{ "--gel": gelatina(area.cor) } as CSSProperties}
            className="gelatina flex lg:flex-col items-baseline lg:items-start justify-between h-20 lg:h-80 px-5 lg:px-7 py-6 text-[#0C0C0D] focus-visible:outline-[#0C0C0D] focus-visible:-outline-offset-4"
          >
            <span className="tipo-aberto text-xl lg:text-[1.375rem] leading-none whitespace-nowrap">{area.nome}</span>
            <span className="tabular-nums whitespace-nowrap">
              {area.total} {area.total === 1 ? "projeto" : "projetos"}
            </span>
          </LinkSuave>
        </li>
      ))}
    </ul>
  );
}
