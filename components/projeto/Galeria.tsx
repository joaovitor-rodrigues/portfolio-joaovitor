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
      <div className={fotos.length === 1 ? "" : "columns-2 lg:columns-3 gap-3 sm:gap-4"}>
        {fotos.map((url, i) => (
          <button
            key={url + i}
            ref={(el) => {
              botoes.current[i] = el;
            }}
            type="button"
            onClick={() => abrir(i)}
            className="group relative block w-full overflow-hidden rounded-lg bg-[#F0F0F4] break-inside-avoid mb-3 sm:mb-4 scroll-my-20"
            aria-label={`Ampliar foto ${i + 1} de ${fotos.length}`}
          >
            <SmartImage
              src={url}
              alt={`${titulo}, foto ${i + 1}`}
              widths={[480, 800, 1200, 2000]}
              sizes={
                fotos.length === 1
                  ? "(min-width: 1152px) 1104px, 100vw"
                  : "(min-width: 1152px) 357px, (min-width: 1024px) 33vw, 50vw"
              }
              reserveSpace
              className="w-full h-auto block transition duration-500 ease-out group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      {aberta !== null && (
        <Lightbox fotos={fotos} titulo={titulo} indice={aberta} miniatura={miniatura} onTrocar={setAberta} onFechar={fechar} />
      )}
    </>
  );
}
