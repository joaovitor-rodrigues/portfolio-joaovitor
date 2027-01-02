import type { Projeto } from "@/lib/projetos";
import Louro from "@/components/Louro";
import LinkSuave from "@/components/transicoes/LinkSuave";
import { PAGINA } from "@/components/estilos";

/** "Categoria Estadual, Festival de Cinema de Canoas, 2025" */
export function detalhePremio(projeto: Projeto, premio: Projeto["premios"][number]): string {
  const festival = projeto.festivais.find((f) => f.id === premio.festivalId)?.nome;
  return [premio.categoria, festival, premio.ano].filter(Boolean).join(", ");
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

  const premiados = filmes.filter((f) => f.premios.length > 0);
  const selecionados = filmes.filter((f) => f.festivais.length > 0);

  return (
    <section className={`${PAGINA} mt-24 sm:mt-36`}>
      <h2 className="tipo-aberto text-3xl sm:text-5xl leading-none">Prêmios e festivais</h2>

      {premiados.map(({ projeto, premios }) => (
        <div key={projeto.slug} className="mt-12 grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-3">
            <Filme projeto={projeto} />
          </div>
          {/* Quatro prêmios em 2 × 2, para nenhum sobrar sozinho na linha */}
          <ul className={`lg:col-span-9 grid sm:grid-cols-2 gap-y-8 ${premios.length === 4 ? "" : "xl:grid-cols-3"}`}>
            {premios.map((p) => (
              <li key={p.id}>
                <Louro nome={p.nome} detalhe={detalhePremio(projeto, p)} />
              </li>
            ))}
          </ul>
        </div>
      ))}

      {selecionados.length > 0 && (
        <div className="mt-16 sm:mt-20 bg-quadro p-6 sm:p-10">
          <h3 className="tipo-aberto text-xl">Seleções em festivais</h3>
          <dl className="mt-6 space-y-6">
            {selecionados.map(({ projeto, festivais }) => (
              <div key={projeto.slug} className="grid gap-1 lg:grid-cols-12 lg:gap-6">
                <dt className="lg:col-span-4 font-semibold">{projeto.titulo}</dt>
                <dd className="lg:col-span-8 tipo-estreito text-lg leading-snug">
                  {festivais.map((f) => f.nome).join(", ")}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}

function Filme({ projeto }: { projeto: Projeto }) {
  return (
    <>
      <h3 className="tipo-aberto text-2xl leading-[1.1] text-balance">
        <LinkSuave href={`/projetos/${projeto.slug}`} capa={projeto.slug} className="hover:text-destaque transition-colors">
          {projeto.titulo}
        </LinkSuave>
      </h3>
      <p className="mt-1.5 text-suave">{projeto.funcaoRealizada}</p>
    </>
  );
}
