"use client";

import { useState } from "react";
import SmartImage from "@/components/SmartImage";
import { previa } from "@/lib/transicoes";

/** Capa do projeto. Chega com o still do card clicado e troca pela versão grande quando ela carrega. */
export default function Capa({ slug, src, titulo }: { slug: string; src: string; titulo: string }) {
  const [preview] = useState(() =>
    typeof window !== "undefined" && previa.slug === slug ? previa.src : undefined
  );

  return (
    <div data-capa={slug} className="relative aspect-video overflow-hidden rounded-xl bg-[#F0F0F4]">
      <SmartImage
        src={src}
        alt={`Cena de ${titulo}`}
        widths={[800, 1200, 2000]}
        sizes="(min-width: 1152px) 1104px, 100vw"
        preview={preview}
        priority
        className="w-full h-full object-cover transition-opacity duration-300"
      />
    </div>
  );
}
