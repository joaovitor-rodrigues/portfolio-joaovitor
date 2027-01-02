/** Prêmio entre ramos de louro, como nos cartazes de filmes que passaram por festivais. */
export default function Louro({ nome, detalhe }: { nome: string; detalhe: string }) {
  return (
    <div className="flex items-center justify-center gap-1 text-destaque">
      <Ramo />
      <p className="w-36 text-center tipo-estreito text-texto">
        <span className="block text-lg leading-[1.1] font-semibold text-balance">{nome}</span>
        <span className="block mt-1.5 text-sm leading-tight text-suave text-balance">{detalhe}</span>
      </p>
      <Ramo espelhado />
    </div>
  );
}

// Folhas ao longo de um arco, menores na ponta
const FOLHAS = Array.from({ length: 8 }, (_, i) => {
  const t = i / 7;
  const angulo = (100 + t * 125) * (Math.PI / 180);
  return {
    x: +(46 + 38 * Math.cos(angulo)).toFixed(1),
    y: +(50 + 44 * Math.sin(angulo)).toFixed(1),
    giro: Math.round(100 + t * 125 + 90),
    tamanho: +(1 - t * 0.35).toFixed(2),
  };
});

function Ramo({ espelhado = false }: { espelhado?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 100"
      fill="currentColor"
      className={`h-28 w-auto flex-shrink-0 ${espelhado ? "-scale-x-100" : ""}`}
    >
      {FOLHAS.map((f) => (
        <g key={f.y} transform={`translate(${f.x} ${f.y}) rotate(${f.giro}) scale(${f.tamanho})`}>
          <path d="M0 0C3 -9 12 -11 19 -7C14 0 7 3 0 0Z" />
          <path d="M0 0C3 9 12 11 19 7C14 0 7 -3 0 0Z" />
        </g>
      ))}
    </svg>
  );
}
