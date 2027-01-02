"use client";

import { useState } from "react";

const YOUTUBE = /(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{11})/;

/** Mostra só a imagem do vídeo; o player do YouTube (cerca de 1 MB) entra quando a pessoa dá play. */
export default function Video({ url, titulo }: { url: string; titulo: string }) {
  const [tocando, setTocando] = useState(false);
  const id = url.match(YOUTUBE)?.[1];

  if (!id || tocando) {
    return (
      <iframe
        src={id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : url}
        title={`Vídeo: ${titulo}`}
        loading="lazy"
        className="w-full aspect-video rounded-xl bg-black"
        allowFullScreen
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTocando(true)}
      aria-label={`Assistir a ${titulo}`}
      className="group relative block w-full aspect-video overflow-hidden rounded-xl bg-black"
    >
      <img
        src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        // Vídeos antigos não têm a miniatura grande: o YouTube devolve uma de 120 px no lugar
        onLoad={(e) => {
          const img = e.currentTarget;
          if (img.naturalWidth <= 120 && !img.src.includes("hqdefault")) {
            img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
          }
        }}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="w-20 h-20 rounded-full bg-white flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
          <svg aria-hidden="true" className="w-8 h-8 ml-1 text-purple-700" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7 4.500v15l12.500-7.500z" />
          </svg>
        </span>
      </span>
    </button>
  );
}
