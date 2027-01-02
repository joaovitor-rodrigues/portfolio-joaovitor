import type { Projeto } from "@/lib/projetos";
import type { FuncaoEquipe } from "@/lib/funcoes";
import type { DepartamentoEquipe } from "@/lib/departamentos";
import type { Pessoa } from "@/lib/pessoas";
import { resolveImageUrl } from "@/lib/gdrive";

interface Props {
  projeto: Projeto;
  funcoes: FuncaoEquipe[];
  departamentos: DepartamentoEquipe[];
  pessoas: Pessoa[];
}

interface Nome {
  id: string;
  nome: string;
  fotoUrl?: string;
  instagramUrl?: string;
}

/** Elenco e equipe no formato de créditos finais: função à direita do eixo central, nome à esquerda. */
export default function Creditos({ projeto, funcoes, departamentos, pessoas }: Props) {
  // Membro vinculado a uma Pessoa usa os dados atuais dela
  const atualizar = (m: { id: string; pessoaId?: string; fotoUrl?: string; instagramUrl?: string }, nome: string): Nome => {
    const pessoa = m.pessoaId ? pessoas.find((p) => p.id === m.pessoaId) : undefined;
    return {
      id: m.id,
      nome: pessoa?.nome ?? nome,
      fotoUrl: pessoa?.fotoUrl ?? m.fotoUrl,
      instagramUrl: pessoa?.instagramUrl ?? m.instagramUrl,
    };
  };

  const elenco = projeto.mostrarElenco
    ? projeto.elenco.filter((m) => m.ator?.trim()).map((m) => ({ papel: m.personagem, pessoa: atualizar(m, m.ator) }))
    : [];

  // Departamento → função → nomes, na ordem em que aparecem no admin
  const equipe = new Map<string, Map<string, Nome[]>>();
  if (projeto.mostrarEquipe) {
    for (const m of projeto.equipe.filter((m) => m.nome?.trim())) {
      const funcao = funcoes.find((f) => f.id === m.funcaoId);
      const departamento = departamentos.find((d) => d.id === funcao?.departamentoId)?.nome ?? "Equipe";
      const grupo = equipe.get(departamento) ?? new Map<string, Nome[]>();
      const nomeFuncao = funcao?.nome ?? "";
      grupo.set(nomeFuncao, [...(grupo.get(nomeFuncao) ?? []), atualizar(m, m.nome)]);
      equipe.set(departamento, grupo);
    }
  }

  if (elenco.length === 0 && equipe.size === 0) return null;

  return (
    <section>
      <h2 className="font-display text-2xl sm:text-3xl tracking-tight">Créditos</h2>
      <div className="mt-8 md:columns-2 gap-12">
        {elenco.length > 0 && (
          <Bloco titulo="Elenco">
            {elenco.map(({ papel, pessoa }) => (
              <Linha key={pessoa.id} funcao={papel} nomes={[pessoa]} />
            ))}
          </Bloco>
        )}
        {Array.from(equipe, ([departamento, grupo]) => (
          <Bloco key={departamento} titulo={departamento}>
            {Array.from(grupo, ([funcao, nomes]) => (
              <Linha key={funcao} funcao={funcao} nomes={nomes} />
            ))}
          </Bloco>
        ))}
      </div>
    </section>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="break-inside-avoid pb-10">
      <h3 className="text-center font-display text-lg text-[#111118]">{titulo}</h3>
      <dl className="mt-3 space-y-1.5">{children}</dl>
    </div>
  );
}

function Linha({ funcao, nomes }: { funcao: string; nomes: Nome[] }) {
  return (
    // Sem função (elenco de documentário), o nome fica sozinho no centro
    <div className={funcao ? "grid grid-cols-2 gap-x-5 leading-snug" : "flex justify-center leading-snug"}>
      <dt className={funcao ? "text-right text-[#6B7280] py-0.5" : "sr-only"}>{funcao || "Participação"}</dt>
      <dd>
        {nomes.map((n) => {
          const usuario = n.instagramUrl?.trim().replace(/^@/, "");
          const href = usuario && (/^https?:\/\//.test(usuario) ? usuario : `https://instagram.com/${usuario}`);
          const conteudo = (
            <>
              {n.fotoUrl && (
                <img src={resolveImageUrl(n.fotoUrl, 96)} alt="" loading="lazy" decoding="async" className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
              )}
              {n.nome}
            </>
          );
          return href ? (
            <a
              key={n.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              title={`${n.nome} no Instagram`}
              className="flex items-center gap-2 py-0.5 underline underline-offset-4 decoration-[#D1D5DB] hover:text-purple-700 hover:decoration-purple-700 transition-colors"
            >
              {conteudo}
            </a>
          ) : (
            <span key={n.id} className="flex items-center gap-2 py-0.5">
              {conteudo}
            </span>
          );
        })}
      </dd>
    </div>
  );
}
