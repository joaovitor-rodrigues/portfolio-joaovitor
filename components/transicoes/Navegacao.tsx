"use client";

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";
import { animar, podeAnimar, previa } from "@/lib/transicoes";
import type { TipoTransicao } from "@/lib/transicoes";

interface Destino {
  href: string;
  tipo?: TipoTransicao;
  /** Slug do projeto, quando o still do link se transforma na capa. */
  capa?: string;
  capaSrc?: string;
}

interface Navegacao {
  preparar: (href: string) => void;
  navegar: (destino: Destino) => void;
}

const Contexto = createContext<Navegacao | null>(null);

export function useNavegacao(): Navegacao {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useNavegacao precisa estar dentro de <NavegacaoProvider>");
  return valor;
}

// O Next guarda uma página pré-carregada por 5 minutos; depois disso ela é buscada de novo.
const VALIDADE = 5 * 60_000;
const ESPERA_MAXIMA = 8_000;
const SLUG = /^\/projetos\/([^/]+)$/;

function enderecoAtual() {
  return location.pathname + location.search;
}

/** Avisa quando a página nova já está na tela. Separado por causa do Suspense de useSearchParams. */
function Observador({ aoTrocar }: { aoTrocar: () => void }) {
  const pathname = usePathname();
  const busca = useSearchParams().toString();
  useEffect(aoTrocar, [pathname, busca, aoTrocar]);
  return null;
}

export default function NavegacaoProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);

  const prontas = useRef(new Map<string, { em: number; pronta: Promise<boolean> }>());
  const pedido = useRef(0);
  const barra = useRef<ReturnType<typeof setTimeout>>();
  const concluir = useRef<(() => void) | null>(null);
  const enderecoNaTela = useRef("");
  const rolagens = useRef(new Map<string, number>());

  const aoTrocar = useCallback(() => {
    if (enderecoNaTela.current && enderecoNaTela.current !== enderecoAtual()) {
      document.documentElement.dataset.navegou = "";
    }
    enderecoNaTela.current = enderecoAtual();
    clearTimeout(barra.current);
    setCarregando(false);
    concluir.current?.();
    concluir.current = null;
  }, []);

  /**
   * Carrega a página antes de animar. A transição congela a tela enquanto espera,
   * então só começa com o conteúdo em mãos. Resolve `false` se a rede demorar demais.
   */
  const aquecer = useCallback(
    (href: string): Promise<boolean> => {
      const guardada = prontas.current.get(href);
      if (guardada && Date.now() - guardada.em < VALIDADE) return guardada.pronta;

      const alvo = new URL(href, location.href);
      const pronta = new Promise<boolean>((resolve) => {
        const observador = new PerformanceObserver((lista) => {
          const chegou = lista.getEntries().some((entrada) => {
            const url = new URL(entrada.name);
            if (url.pathname !== alvo.pathname || !url.searchParams.has("_rsc")) return false;
            url.searchParams.delete("_rsc");
            return url.searchParams.toString() === alvo.searchParams.toString();
          });
          if (chegou) encerrar(true);
        });
        const limite = setTimeout(() => {
          prontas.current.delete(href);
          encerrar(false);
        }, ESPERA_MAXIMA);
        function encerrar(ok: boolean) {
          observador.disconnect();
          clearTimeout(limite);
          resolve(ok);
        }
        observador.observe({ type: "resource" });
      });
      prontas.current.set(href, { em: Date.now(), pronta });
      router.prefetch(href, { kind: PrefetchKind.FULL });
      return pronta;
    },
    [router]
  );

  /** Troca de rota dentro da transição; termina quando a página nova está na tela. */
  const trocar = useCallback((executar: () => void) => {
    return new Promise<void>((resolve) => {
      concluir.current = resolve;
      setTimeout(resolve, 2_500); // nunca deixa a tela congelada
      executar();
    });
  }, []);

  const navegar = useCallback(
    async ({ href, tipo = "pagina", capa, capaSrc }: Destino) => {
      if (href === enderecoAtual()) {
        window.scrollTo({ top: 0, behavior: podeAnimar() ? "smooth" : "auto" });
        return;
      }
      const meu = ++pedido.current;
      previa.slug = capa;
      previa.src = capaSrc;

      clearTimeout(barra.current);
      barra.current = setTimeout(() => setCarregando(true), 150);

      const empurrar = () => router.push(href, { scroll: tipo !== "filtro" });
      const pronta = await aquecer(href);
      if (meu !== pedido.current) return; // a pessoa clicou em outra coisa

      if (pronta && podeAnimar()) animar(tipo, () => trocar(empurrar), capa);
      else empurrar();
    },
    [aquecer, router, trocar]
  );

  // Lembra a rolagem de cada página, para o "voltar" animado devolver a pessoa ao mesmo ponto.
  useEffect(() => {
    const guardar = () => {
      if (enderecoNaTela.current === enderecoAtual() && !concluir.current) {
        rolagens.current.set(enderecoNaTela.current, window.scrollY);
      }
    };
    window.addEventListener("scroll", guardar, { passive: true });
    return () => window.removeEventListener("scroll", guardar);
  }, []);

  // Botão voltar/avançar: segura o evento, começa a transição e só então o entrega ao Next.
  useEffect(() => {
    let repetido = false;
    const aoVoltar = (evento: PopStateEvent) => {
      if (repetido) return;
      pedido.current++; // cancela um clique ainda em andamento
      const de = enderecoNaTela.current;
      const para = enderecoAtual();
      const peloNavegador = (evento as PopStateEvent & { hasUAVisualTransition?: boolean })
        .hasUAVisualTransition;
      if (peloNavegador || !podeAnimar() || de === para || !evento.state?.__NA) return;

      evento.stopImmediatePropagation();
      const slugDe = de.match(SLUG)?.[1];
      const slugPara = location.pathname.match(SLUG)?.[1];
      const temCard = slugPara && document.querySelector(`[data-capa="${CSS.escape(slugPara)}"]`);
      const capa = temCard ? slugPara : slugDe;
      const filtro = de.startsWith("/projetos") && para.startsWith("/projetos") && !slugDe && !slugPara;

      animar(
        capa ? "capa" : filtro ? "filtro" : "pagina",
        async () => {
          await trocar(() => {
            repetido = true;
            window.dispatchEvent(new PopStateEvent("popstate", { state: evento.state }));
            repetido = false;
          });
          window.scrollTo({ top: rolagens.current.get(para) ?? 0, behavior: "instant" });
        },
        capa
      );
    };
    window.addEventListener("popstate", aoVoltar, { capture: true });
    return () => window.removeEventListener("popstate", aoVoltar, { capture: true });
  }, [trocar]);

  const valor = useMemo(
    () => ({ preparar: (href: string) => void aquecer(href), navegar }),
    [aquecer, navegar]
  );

  return (
    <Contexto.Provider value={valor}>
      <Suspense fallback={null}>
        <Observador aoTrocar={aoTrocar} />
      </Suspense>
      <div aria-hidden="true" className={`barra-carregando ${carregando ? "ativa" : ""}`} />
      {children}
    </Contexto.Provider>
  );
}
