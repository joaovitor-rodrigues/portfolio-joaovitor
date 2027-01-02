import { gelatina } from "@/lib/cor";

/** Amostra da cor de uma área. Acompanha sempre o nome dela, por isso fica fora do leitor de tela. */
export default function Gelatina({ cor, className = "w-3 h-4" }: { cor: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block flex-shrink-0 ${className}`}
      style={{ backgroundColor: gelatina(cor) }}
    />
  );
}
