import type { CSSProperties } from "react";
import type { Projeto } from "@/lib/projetos";
import { fichaCurta } from "@/lib/seo";
import SmartImage from "@/components/SmartImage";
import LinkSuave from "@/components/transicoes/LinkSuave";

interface Props {
  projeto: Projeto;
  /** Largura do card na tela, para o navegador escolher o tamanho da foto. */
  sizes?: string;
  priority?: boolean;
  /** principal: o filme que abre a página inicial. */
  variante?: "padrao" | "principal";
  /** Nível do título, conforme a seção em que o card está. */
  titulo?: "h2" | "h3";
}

export default function ProjectCard({
  projeto,
  sizes = "(min-width: 1024px) 352px, (min-width: 640px) 50vw, 100vw",
  priority = false,
  variante = "padrao",
  titulo: Titulo = "h3",
}: Props) {
  const principal = variante === "principal";
  const premios = projeto.mostrarPremios ? projeto.premios.length : 0;

  return (
    <article data-card style={{ "--card": `card-${projeto.slug}` } as CSSProperties}>
      <LinkSuave href={`/projetos/${projeto.slug}`} capa={projeto.slug} className="group block rounded-xl">
        <div
          data-capa={projeto.slug}
          className={`relative overflow-hidden rounded-xl bg-[#F0F0F4] ${
            principal ? "abrir-quadro aspect-video lg:aspect-[2/1]" : "aspect-video"
          }`}
        >
          {projeto.thumb ? (
            <SmartImage
              src={projeto.thumb}
              alt={`Cena de ${projeto.titulo}`}
              widths={principal ? [800, 1200, 2000] : [480, 800, 1200]}
              sizes={principal ? "(min-width: 1152px) 1104px, 100vw" : sizes}
              priority={priority}
              className="w-full h-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-sm text-[#6B7280]">Sem imagem</span>
          )}
        </div>

        <div className={principal ? "mt-5 sm:flex sm:items-baseline sm:justify-between sm:gap-8" : "mt-4"}>
          <div>
            <Titulo
              className={`font-display leading-snug text-balance group-hover:text-purple-700 transition-colors ${
                principal ? "text-2xl sm:text-3xl" : "text-lg"
              }`}
            >
              {projeto.titulo}
            </Titulo>
            {projeto.funcaoRealizada && (
              <p className={`mt-1 font-medium text-purple-700 ${principal ? "" : "text-sm"}`}>{projeto.funcaoRealizada}</p>
            )}
          </div>
          <p className="mt-1 text-sm text-[#6B7280] sm:flex-shrink-0">
            {fichaCurta(projeto)}
            {premios > 0 && (
              <span className="block font-medium text-[#92400E]">
                {premios} {premios === 1 ? "prêmio" : "prêmios"}
              </span>
            )}
          </p>
        </div>
      </LinkSuave>
    </article>
  );
}
