/**
 * Gelatina: a cor escolhida no painel para cada área, levada para a mesma luminosidade
 * e saturação das outras. O matiz continua sendo o do painel; o conjunto passa a combinar,
 * e o texto preto fica legível sobre qualquer uma.
 */
const LUZ = 0.71;
const SATURACAO = 0.2;

const paraLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const paraSrgb = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** Matiz da cor no espaço OKLab, em radianos. */
function matiz([r, g, b]: number[]): number {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return Math.atan2(bb, a);
}

function oklchParaLinear(luz: number, saturacao: number, h: number): number[] {
  const a = saturacao * Math.cos(h);
  const b = saturacao * Math.sin(h);
  const l = (luz + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (luz - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (luz - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function gelatina(hex: string): string {
  const partes = hex.match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
  if (!partes) return hex;
  const h = matiz(partes.slice(1).map((p) => paraLinear(parseInt(p, 16) / 255)));

  // Reduz a saturação só até a cor caber na tela
  let saturacao = SATURACAO;
  let rgb = oklchParaLinear(LUZ, saturacao, h);
  while (saturacao > 0 && rgb.some((c) => c < 0 || c > 1)) {
    saturacao -= 0.005;
    rgb = oklchParaLinear(LUZ, saturacao, h);
  }
  const canal = (c: number) => Math.round(255 * Math.min(1, Math.max(0, paraSrgb(Math.min(1, Math.max(0, c))))));
  return `#${rgb.map((c) => canal(c).toString(16).padStart(2, "0")).join("")}`;
}
