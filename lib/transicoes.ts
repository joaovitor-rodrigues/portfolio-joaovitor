/**
 * Transições entre páginas com a View Transitions API.
 * O CSS correspondente está em app/globals.css, na seção "Transições".
 */

/** capa: o still do card vira a capa do projeto. filtro: os cards deslizam. pagina: dissolve. */
export type TipoTransicao = "capa" | "filtro" | "pagina" | "foto";

interface ViewTransition {
  finished: Promise<void>;
  ready: Promise<void>;
}
type DocumentoComTransicao = Document & {
  startViewTransition?: (atualizar: () => Promise<void> | void) => ViewTransition;
};

export function podeAnimar(): boolean {
  return (
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

let atual = 0;

/** Roda `atualizar` dentro de uma transição. `capa` é o slug do projeto cujo still se move. */
export function animar(
  tipo: TipoTransicao,
  atualizar: () => Promise<void> | void,
  capa?: string
): Promise<void> {
  const id = ++atual;
  const html = document.documentElement;
  html.dataset.transicao = tipo;

  const regra = document.createElement("style");
  if (capa) {
    regra.textContent = `[data-capa="${CSS.escape(capa)}"]{view-transition-name:capa}`;
    document.head.append(regra);
  }

  const transicao = (document as DocumentoComTransicao).startViewTransition!(atualizar);
  // O navegador pode pular a animação (aba oculta, outra transição); a troca de página acontece igual.
  transicao.ready.catch(() => {});
  return transicao.finished
    .catch(() => {})
    .then(() => {
      regra.remove();
      if (id === atual) delete html.dataset.transicao;
    });
}

/** Still que acabou de ser clicado: serve de prévia enquanto a capa grande carrega. */
export const previa: { slug?: string; src?: string } = {};
