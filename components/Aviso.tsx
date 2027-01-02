import type { ReactNode } from "react";

/** Página curta de recado: mensagem enviada, endereço inexistente, falha ao carregar. */
export default function Aviso({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <main id="conteudo" className="max-w-6xl mx-auto px-5 sm:px-6 pt-20 sm:pt-32 min-h-[55vh]">
      <h1 className="font-display text-4xl sm:text-5xl tracking-tight text-balance">{titulo}</h1>
      <p className="mt-5 text-lg leading-relaxed text-[#4B5563] max-w-xl">{texto}</p>
      <div className="mt-8 flex flex-wrap gap-3">{children}</div>
    </main>
  );
}

export const BOTAO_PRINCIPAL =
  "px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors";
export const BOTAO_SECUNDARIO =
  "px-5 py-3 border border-[#D1D5DB] text-[#374151] hover:border-purple-400 hover:text-purple-700 font-medium rounded-lg transition-colors";
