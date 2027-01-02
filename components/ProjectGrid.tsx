import type { Projeto } from "@/lib/projetos";
import type { Categoria } from "@/lib/categorias";
import ProjectCard from "./ProjectCard";

/** Ritmo de dois quadros grandes e três menores. Uma última fileira incompleta fica com os grandes. */
export default function ProjectGrid({ projetos, areas }: { projetos: Projeto[]; areas: Categoria[] }) {
  const inicioDaSobra = projetos.length - (projetos.length % 5);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-x-5 lg:gap-x-6 gap-y-10 lg:gap-y-14">
      {projetos.map((projeto, i) => {
        const sobra = i >= inicioDaSobra && projetos.length % 5 !== 0;
        const grande = i % 5 < 2 || (sobra && projetos.length % 5 === 4);
        return (
          <div key={projeto.slug} className={grande ? "lg:col-span-3" : "lg:col-span-2"}>
            <ProjectCard
              projeto={projeto}
              areas={areas}
              titulo="h2"
              grande={grande}
              priority={i < 2}
              sizes={
                grande
                  ? "(min-width: 1280px) 604px, (min-width: 640px) 50vw, 100vw"
                  : "(min-width: 1280px) 395px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              }
            />
          </div>
        );
      })}
    </div>
  );
}
