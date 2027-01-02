import type { Projeto } from "@/lib/projetos";
import ProjectCard from "./ProjectCard";

export default function ProjectGrid({ projetos }: { projetos: Projeto[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
      {projetos.map((projeto, i) => (
        <ProjectCard key={projeto.slug} projeto={projeto} titulo="h2" priority={i < 3} />
      ))}
    </div>
  );
}
