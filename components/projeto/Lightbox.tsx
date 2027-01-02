"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, TouchEvent } from "react";
import { resolveImageUrl } from "@/lib/gdrive";

export interface Miniatura {
  src: string;
  proporcao: number;
}

interface Props {
  fotos: string[];
  titulo: string;
  indice: number;
  miniatura: (i: number) => Miniatura | null;
  onTrocar: (i: number) => void;
  onFechar: (i: number) => void;
}

const BOTAO =
  "flex items-center justify-center w-12 h-12 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-white";

export default function Lightbox({ fotos, titulo, indice, miniatura, onTrocar, onFechar }: Props) {
  const dialogo = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const [direcao, setDirecao] = useState<"" | "lb-enter-right" | "lb-enter-left">("");
  const total = fotos.length;

  const andar = useCallback(
    (passo: 1 | -1) => {
      if (total < 2) return;
      setDirecao(passo === 1 ? "lb-enter-right" : "lb-enter-left");
      onTrocar((indice + passo + total) % total);
    },
    [indice, onTrocar, total]
  );

  function ir(i: number) {
    if (i === indice) return;
    setDirecao(i > indice ? "lb-enter-right" : "lb-enter-left");
    onTrocar(i);
  }

  // Trava a rolagem da página e leva o foco para dentro da galeria
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogo.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);

  // Deixa as vizinhas carregadas
  useEffect(() => {
    for (const passo of [1, -1]) {
      const img = new Image();
      img.src = resolveImageUrl(fotos[(indice + passo + total) % total], 2000);
    }
  }, [fotos, indice, total]);

  function aoTeclar(e: KeyboardEvent) {
    if (e.key === "Escape") onFechar(indice);
    else if (e.key === "ArrowRight") andar(1);
    else if (e.key === "ArrowLeft") andar(-1);
    else if (e.key === "Tab") {
      // O foco circula só pelos botões da galeria
      const botoes = Array.from(dialogo.current?.querySelectorAll("button") ?? []);
      const primeiro = botoes[0];
      const ultimo = botoes[botoes.length - 1];
      const ativo = document.activeElement;
      if (e.shiftKey && (ativo === primeiro || ativo === dialogo.current)) {
        e.preventDefault();
        ultimo?.focus();
      } else if (!e.shiftKey && ativo === ultimo) {
        e.preventDefault();
        primeiro?.focus();
      }
    }
  }

  function aoSoltar(e: TouchEvent) {
    const inicio = toque.current;
    toque.current = null;
    if (!inicio) return;
    const dx = e.changedTouches[0].clientX - inicio.x;
    const dy = e.changedTouches[0].clientY - inicio.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) andar(dx < 0 ? 1 : -1);
  }

  const parar = (acao: () => void) => (e: MouseEvent) => {
    e.stopPropagation();
    acao();
  };

  return (
    <div
      ref={dialogo}
      role="dialog"
      aria-modal="true"
      aria-label={`Fotos de ${titulo}`}
      tabIndex={-1}
      onKeyDown={aoTeclar}
      onClick={() => onFechar(indice)}
      onTouchStart={(e) => {
        toque.current =
          e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      }}
      onTouchEnd={aoSoltar}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/[0.92] backdrop-blur-md outline-none"
    >
      <Foto
        key={indice}
        src={resolveImageUrl(fotos[indice], 2000)}
        alt={`${titulo}, foto ${indice + 1}`}
        miniatura={miniatura(indice)}
        className={direcao}
      />

      <p aria-live="polite" className="absolute top-4 left-1/2 -translate-x-1/2 text-sm text-white/70 tabular-nums tracking-wide">
        {indice + 1} / {total}
      </p>
      <button type="button" aria-label="Fechar" onClick={parar(() => onFechar(indice))} className={`${BOTAO} absolute top-3 right-3`}>
        <Icone d="M6 18L18 6M6 6l12 12" />
      </button>
      {total > 1 && (
        <>
          <button type="button" aria-label="Foto anterior" onClick={parar(() => andar(-1))} className={`${BOTAO} absolute left-2 sm:left-4`}>
            <Icone d="M15 19l-7-7 7-7" />
          </button>
          <button type="button" aria-label="Próxima foto" onClick={parar(() => andar(1))} className={`${BOTAO} absolute right-2 sm:right-4`}>
            <Icone d="M9 5l7 7-7 7" />
          </button>
          {/* Só para o mouse: pelo teclado, as setas já percorrem as fotos */}
          <div aria-hidden="true" className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center">
            {fotos.map((_, i) => (
              <span key={i} onClick={parar(() => ir(i))} className="p-1 py-2.5 cursor-pointer">
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    i === indice ? "w-5 bg-white" : "w-1.5 bg-white/30 hover:bg-white/60"
                  }`}
                />
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Icone({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={d} />
    </svg>
  );
}

interface FotoProps {
  src: string;
  alt: string;
  miniatura: Miniatura | null;
  className: string;
}

/** Ocupa o tamanho final desde o início, com a miniatura por baixo, e troca quando a grande chega. */
function Foto({ src, alt, miniatura, className }: FotoProps) {
  const [inicial] = useState(miniatura);
  const [proporcao, setProporcao] = useState(inicial?.proporcao ?? 1.5);
  const [carregada, setCarregada] = useState(false);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`foto-aberta relative overflow-hidden rounded-xl shadow-2xl bg-cover bg-center ${className}`}
      style={{
        aspectRatio: proporcao,
        width: `min(92vw, ${84 * proporcao}vh)`,
        backgroundImage: inicial ? `url("${inicial.src}")` : undefined,
      }}
    >
      {!carregada && !inicial && (
        <span aria-hidden="true" className="absolute inset-0 rounded-xl bg-white/10 animate-pulse" />
      )}
      <img
        src={src}
        alt={alt}
        decoding="async"
        draggable={false}
        onLoad={(e) => {
          setProporcao(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight);
          setCarregada(true);
        }}
        className={`w-full h-full transition-opacity duration-300 ${carregada ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
