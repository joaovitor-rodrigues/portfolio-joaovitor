import type { Projeto } from "@/lib/projetos";
import LinkSuave from "@/components/transicoes/LinkSuave";

/** "Melhor Filme do Júri Popular, Festival de Cinema de Canoas, 2025" */
function premioPorExtenso(projeto: Projeto, premio: Projeto["premios"][number]) {
  const festival = projeto.festivais.find((f) => f.id === premio.festivalId)?.nome;
  return [festival, premio.ano].filter(Boolean).join(", ");
}

/** Prêmios e seleções por filme: prova, para quem está decidindo, de que o trabalho circula. */
export default function Reconhecimento({ projetos }: { projetos: Projeto[] }) {
  const filmes = projetos
    .map((projeto) => ({
      projeto,
      premios: projeto.mostrarPremios ? projeto.premios : [],
      festivais: projeto.mostrarFestivais ? projeto.festivais : [],
    }))
    .filter((f) => f.premios.length + f.festivais.length > 0)
    .sort(
      (a, b) =>
        Number(b.projeto.destaque) - Number(a.projeto.destaque) ||
        b.premios.length - a.premios.length ||
        b.festivais.length - a.festivais.length
    );
  if (filmes.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-6 mt-24 sm:mt-32">
      <h2 className="font-display text-3xl sm:text-4xl tracking-tight">Prêmios e festivais</h2>
      <ul className="mt-8 border-b border-[#E5E7EB]">
        {filmes.map(({ projeto, premios, festivais }) => {
          const nomes = festivais.slice(0, 3).map((f) => f.nome);
          const resto = festivais.length - nomes.length;
          return (
            <li key={projeto.slug} className="grid gap-4 md:grid-cols-12 md:gap-8 py-7 border-t border-[#E5E7EB]">
              <div className="md:col-span-5">
                <LinkSuave
                  href={`/projetos/${projeto.slug}`}
                  className="font-display text-xl leading-snug hover:text-purple-700 transition-colors"
                >
                  {projeto.titulo}
                </LinkSuave>
                <p className="mt-1 text-sm font-medium text-purple-700">{projeto.funcaoRealizada}</p>
              </div>
              <div className="md:col-span-7">
                {premios.length > 0 && (
                  <ul className="space-y-2 mb-3">
                    {premios.map((p) => (
                      <li key={p.id}>
                        <span className="font-medium">{p.nome}</span>
                        <span className="block text-sm text-[#6B7280]">{premioPorExtenso(projeto, p)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {festivais.length > 0 && (
                  <p className="text-sm leading-relaxed text-[#6B7280]">
                    {festivais.length === 1 ? "Selecionado em " : `Selecionado em ${festivais.length} festivais: `}
                    {nomes.join(", ")}
                    {resto > 0 && ` e mais ${resto}`}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
