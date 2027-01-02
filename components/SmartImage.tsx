"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { imageSrcSet, resolveImageUrl } from "@/lib/gdrive";
import type { ImageWidth } from "@/lib/gdrive";

interface Props {
  src: string;
  alt: string;
  /** Larguras oferecidas ao navegador; ele escolhe conforme a tela. */
  widths: ImageWidth[];
  /** Largura que a imagem ocupa no layout (atributo sizes do HTML). */
  sizes: string;
  /** Imagens visíveis ao abrir a página; as demais só carregam perto da tela. */
  priority?: boolean;
  /** Para imagens de altura livre (galeria): reserva 3:2 até a foto chegar. */
  reserveSpace?: boolean;
  className?: string;
  style?: CSSProperties;
}

type Status = "loading" | "loaded" | "error";

/**
 * Imagem com esqueleto de carregamento. O elemento pai precisa ser `relative`.
 * O esqueleto fica atrás da imagem, então ela aparece mesmo antes do JavaScript carregar.
 */
export default function SmartImage({
  src,
  alt,
  widths,
  sizes,
  priority = false,
  reserveSpace = false,
  className = "",
  style,
}: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<Status>("loading");

  // A imagem pode terminar (ou falhar) antes da hidratação, quando onLoad/onError ainda não existem.
  useEffect(() => {
    const img = ref.current;
    if (!img?.complete) {
      setStatus("loading");
      return;
    }
    setStatus(img.naturalWidth > 0 ? "loaded" : "error");
  }, [src]);

  return (
    <>
      {status === "loading" && <span aria-hidden="true" className="skeleton absolute inset-0" />}
      {status === "error" && (
        <span className="absolute inset-0 flex items-center justify-center text-sm text-[#9CA3AF]">
          Imagem indisponível
        </span>
      )}
      <img
        ref={ref}
        src={resolveImageUrl(src, widths[widths.length - 1])}
        srcSet={imageSrcSet(src, widths)}
        sizes={sizes}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        className={`relative text-transparent ${className} ${
          reserveSpace && status !== "loaded" ? "aspect-[3/2] object-cover" : ""
        } ${status === "error" ? "invisible" : ""}`}
        style={style}
      />
    </>
  );
}
