"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import SmartImage from "@/components/SmartImage";
import { animar, podeAnimar } from "@/lib/transicoes";
import Lightbox from "./Lightbox";
import type { Miniatura } from "./Lightbox";

export default function Galeria({ fotos, titulo }: { fotos: string[]; titulo: string }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);

  /** A foto pequena já está na tela: dela saem a proporção e a prévia da versão grande. */
  function miniatura(i: number): Miniatura | null {
    const img = botoes.current[i]?.querySelector("img");
    if (!img?.complete || !img.naturalWidth) return null;
    return { src: img.currentSrc, proporcao: img.naturalWidth / img.naturalHeight };
  }

  function abrir(i: number) {
    const botao = botoes.current[i];
    if (!botao || !miniatura(i) || !podeAnimar()) return setAberta(i);
    botao.style.viewTransitionName = "foto";
    animar("foto", () => {
      botao.style.viewTransitionName = "";
      flushSync(() => setAberta(i));
    });
  }

  function fechar(i: number) {
    const botao = botoes.current[i];
    const voltarFoco = () => botao?.focus({ preventScroll: true });
    if (!botao || !podeAnimar()) {
      flushSync(() => setAberta(null));
      return voltarFoco();
    }
    animar("foto", () => {
      flushSync(() => setAberta(null));
      botao.scrollIntoView({ block: "nearest", behavior: "instant" });
      botao.style.viewTransitionName = "foto";
      voltarFoco();
    }).then(() => {
      botao.style.viewTransitionName = "";
    });
  }

  return (
    <>
      <div className={fotos.length === 1 ? "" : "columns-1 sm:columns-2 lg:columns-3 gap-4"}>
        {fotos.map((url, i) => (
          <button
            key={url + i}
            ref={(el) => {
              botoes.current[i] = el;
            }}
            type="button"
            onClick={() => abrir(i)}
            className="group relative block w-full overflow-hidden rounded-xl bg-[#F8F8FA] break-inside-avoid mb-4 scroll-my-20"
            aria-label={`Ampliar foto ${i + 1} de ${fotos.length}`}
          >
            <SmartImage
              src={url}
              alt={`${titulo}, foto ${i + 1}`}
              widths={[480, 800, 1200, 2000]}
              sizes={
                fotos.length === 1
                  ? "(min-width: 1024px) 976px, 100vw"
                  : "(min-width: 1024px) 315px, (min-width: 640px) 50vw, 100vw"
              }
              reserveSpace
              className="w-full h-auto block transition duration-500 ease-out group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <svg
                aria-hidden="true"
                className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg"
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </span>
          </button>
        ))}
      </div>

      {aberta !== null && (
        <Lightbox fotos={fotos} titulo={titulo} indice={aberta} miniatura={miniatura} onTrocar={setAberta} onFechar={fechar} />
      )}
    </>
  );
}
