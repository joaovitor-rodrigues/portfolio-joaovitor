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
  /** Versão menor, já carregada, exibida no lugar do esqueleto. */
  preview?: string;
  className?: string;
  style?: CSSProperties;
}

/** initial: antes do JavaScript; a imagem fica visível mesmo que ele nunca carregue. */
type Status = "initial" | "loading" | "loaded" | "error";

/** Imagem com esqueleto de carregamento. O elemento pai precisa ser `relative`. */
export default function SmartImage({
  src,
  alt,
  widths,
  sizes,
  priority = false,
  reserveSpace = false,
  preview,
  className = "",
  style,
}: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<Status>("initial");

  // A imagem pode terminar (ou falhar) antes da hidratação, quando onLoad/onError ainda não existem.
  useEffect(() => {
    const img = ref.current;
    if (!img?.complete) {
      setStatus("loading");
      return;
    }
    setStatus(img.naturalWidth > 0 ? "loaded" : "error");
  }, [src]);

  const waiting = status === "initial" || status === "loading";

  return (
    <>
      {waiting && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 ${preview ? "bg-cover bg-center" : "skeleton"}`}
          style={preview ? { backgroundImage: `url("${preview}")` } : undefined}
        />
      )}
      {status === "error" && (
        <span className="absolute inset-0 flex items-center justify-center text-sm text-[#6B7280]">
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
          reserveSpace && waiting ? "aspect-[3/2] object-cover" : ""
        } ${status === "loading" ? "opacity-0" : ""} ${status === "error" ? "invisible" : ""}`}
        style={style}
      />
    </>
  );
}
