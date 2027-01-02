import type { Projeto } from "@/lib/projetos";
import type { FuncaoEquipe } from "@/lib/funcoes";
import type { DepartamentoEquipe } from "@/lib/departamentos";
import type { Pessoa } from "@/lib/pessoas";
import { resolveImageUrl } from "@/lib/gdrive";
import { ContatoIcon } from "@/lib/contatoIcons";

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
      <h2 className="tipo-aberto text-3xl sm:text-4xl leading-none">Créditos</h2>
      <div className="mt-10 md:columns-2 gap-12">
        {elenco.length > 0 && (
          <Bloco titulo="Elenco">
            {elenco.map(({ papel, pessoa }) => (
              <Linha key={pessoa.id} funcao={papel} nomes={[pessoa]} comFoto />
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
    <div className="break-inside-avoid pb-12">
      <h3 className="text-center tipo-aberto text-lg">{titulo}</h3>
      <dl className="mt-4 space-y-2.5">{children}</dl>
    </div>
  );
}

function Linha({ funcao, nomes, comFoto = false }: { funcao: string; nomes: Nome[]; comFoto?: boolean }) {
  return (
    // Sem função (elenco de documentário), os nomes ficam sozinhos no centro
    <div className={funcao ? "grid grid-cols-[2fr_3fr] sm:grid-cols-2 gap-x-4 sm:gap-x-5" : "flex justify-center"}>
      <dt className={funcao ? "text-right tipo-estreito text-lg leading-snug text-suave" : "sr-only"}>
        {funcao || "Participação"}
      </dt>
      <dd className="space-y-1.5">
        {nomes.map((n) => (
          <Credito key={n.id} pessoa={n} comFoto={comFoto} />
        ))}
      </dd>
    </div>
  );
}

function Credito({ pessoa, comFoto }: { pessoa: Nome; comFoto: boolean }) {
  const instagram = lerInstagram(pessoa.instagramUrl);
  return (
    <div className="flex items-start gap-2.5">
      {comFoto && pessoa.fotoUrl && (
        <img
          src={resolveImageUrl(pessoa.fotoUrl, 96)}
          alt=""
          loading="lazy"
          decoding="async"
          className="w-10 h-10 mt-0.5 rounded-full object-cover flex-shrink-0"
        />
      )}
      <div className="min-w-0">
        <p className="text-lg leading-snug font-semibold">{pessoa.nome}</p>
        {instagram && (
          <a
            href={instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${pessoa.nome} no Instagram`}
            className="inline-flex max-w-full items-center gap-1.5 py-0.5 tipo-estreito text-destaque underline underline-offset-4 decoration-transparent hover:decoration-current transition-colors"
          >
            <ContatoIcon tipo="instagram" className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">@{instagram.usuario}</span>
          </a>
        )}
      </div>
    </div>
  );
}

/** Aceita "@fulano", "fulano" ou o link do perfil. */
function lerInstagram(valor?: string): { usuario: string; href: string } | null {
  const usuario = valor
    ?.trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "");
  return usuario ? { usuario, href: `https://instagram.com/${usuario}` } : null;
}
