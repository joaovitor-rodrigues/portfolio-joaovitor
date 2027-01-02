import type { CSSProperties } from "react";
import type { Projeto } from "@/lib/projetos";
import type { Categoria } from "@/lib/categorias";
import { fichaCurta } from "@/lib/seo";
import Gelatina from "@/components/Gelatina";
import SmartImage from "@/components/SmartImage";
import LinkSuave from "@/components/transicoes/LinkSuave";

interface Props {
  projeto: Projeto;
  /** Áreas do site; o card mostra só as deste projeto. */
  areas: Categoria[];
  /** Largura do card na tela, para o navegador escolher o tamanho da foto. */
  sizes?: string;
  priority?: boolean;
  /** Cards de duas colunas têm título maior que os de três. */
  grande?: boolean;
  /** Nível do título, conforme a seção em que o card está. */
  titulo?: "h2" | "h3";
}

export default function ProjectCard({
  projeto,
  areas,
  sizes = "(min-width: 1280px) 604px, (min-width: 640px) 50vw, 100vw",
  priority = false,
  grande = true,
  titulo: Titulo = "h3",
}: Props) {
  const premios = projeto.mostrarPremios ? projeto.premios.length : 0;
  const doProjeto = areas.filter((a) => projeto.categorias.includes(a.id));

  return (
    <article data-card style={{ "--card": `card-${projeto.slug}` } as CSSProperties}>
      <LinkSuave href={`/projetos/${projeto.slug}`} capa={projeto.slug} className="group block">
        <div data-capa={projeto.slug} className="relative aspect-video overflow-hidden bg-quadro">
          {projeto.thumb ? (
            <SmartImage
              src={projeto.thumb}
              alt={`Cena de ${projeto.titulo}`}
              widths={[480, 800, 1200]}
              sizes={sizes}
              priority={priority}
              className="w-full h-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-sm text-suave">Sem imagem</span>
          )}
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <Titulo
            className={`tipo-aberto leading-[1.1] text-balance group-hover:text-destaque transition-colors ${
              grande ? "text-xl lg:text-2xl" : "text-xl lg:text-lg"
            }`}
          >
            {projeto.titulo}
          </Titulo>
          {doProjeto.length > 0 && (
            <span className="flex mt-1" title={doProjeto.map((a) => a.nome).join(", ")}>
              {doProjeto.map((a) => (
                <Gelatina key={a.id} cor={a.cor} className="w-3.5 h-5" />
              ))}
            </span>
          )}
        </div>
        <p className="mt-1.5 font-medium">{projeto.funcaoRealizada}</p>
        <p className="text-suave">
          {fichaCurta(projeto)}
          {premios > 0 && `, ${premios} ${premios === 1 ? "prêmio" : "prêmios"}`}
        </p>
      </LinkSuave>
    </article>
  );
}
