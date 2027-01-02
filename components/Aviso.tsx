import type { ReactNode } from "react";
import { PAGINA } from "@/components/estilos";

/** Página curta de recado: mensagem enviada, endereço inexistente, falha ao carregar. */
export default function Aviso({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <main id="conteudo" className={`${PAGINA} pt-20 sm:pt-32 min-h-[60vh]`}>
      <h1 className="tipo-aberto text-4xl sm:text-6xl leading-none text-balance">{titulo}</h1>
      <p className="mt-6 text-lg leading-relaxed text-suave max-w-xl">{texto}</p>
      <div className="mt-8 flex flex-wrap gap-3">{children}</div>
    </main>
  );
}
