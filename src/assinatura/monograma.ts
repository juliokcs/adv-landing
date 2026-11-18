/**
 * Monograma determinístico a partir do nome: iniciais desenhadas só com traço
 * (permite animar o desenho) e variações derivadas de um hash do nome.
 * Tudo cabe num viewBox 0 0 100 100, então o mesmo SVG serve de favicon.
 */

export const ESTILOS_MONOGRAMA = ['entrelacado', 'empilhado', 'emoldurado'] as const;
export type EstiloMonograma = (typeof ESTILOS_MONOGRAMA)[number];

/** Um path do monograma, já posicionado no viewBox. */
export interface Traco {
  d: string;
  /** [x, y, escala] aplicados ao path. */
  posicao: [number, number, number];
  /** Largura e altura do desenho antes da escala. */
  tamanho: [number, number];
  /** Espessura final do traço, em unidades do viewBox. */
  espessura: number;
  /** Atributos prontos para o elemento <path>. */
  atributos: { d: string; transform?: string; 'stroke-width': number; pathLength: 1 };
}

export interface Monograma {
  viewBox: '0 0 100 100';
  iniciais: string[];
  tracos: Traco[];
}

/** Altura de maiúscula do alfabeto abaixo. */
const ALTURA = 70;

/**
 * Alfabeto de traço único, geométrico, com altura 70 e largura própria por letra.
 * Só linhas e arcos, para o traço poder ser desenhado de ponta a ponta.
 */
const LETRAS: Record<string, [largura: number, d: string]> = {
  A: [50, 'M0 70L25 0L50 70M9 45H41'],
  B: [45, 'M0 0V70M0 0H24A16 16 0 0 1 24 32H0M24 32H26A19 19 0 0 1 26 70H0'],
  C: [48, 'M48 12A26 35 0 1 0 48 58'],
  D: [48, 'M0 0V70H18A30 35 0 0 0 18 0Z'],
  E: [42, 'M42 0H0V70H42M0 35H34'],
  F: [42, 'M42 0H0V70M0 35H34'],
  G: [50, 'M48 12A26 35 0 1 0 50 52V38H30'],
  H: [44, 'M0 0V70M44 0V70M0 35H44'],
  I: [20, 'M10 0V70M0 0H20M0 70H20'],
  J: [36, 'M36 0V50A18 18 0 0 1 0 52'],
  K: [44, 'M0 0V70M42 0L0 42M14 28L44 70'],
  L: [40, 'M0 0V70H40'],
  M: [54, 'M0 70V0L27 46L54 0V70'],
  N: [44, 'M0 70V0L44 70V0'],
  O: [50, 'M25 0A25 35 0 1 0 25 70A25 35 0 1 0 25 0'],
  P: [40, 'M0 70V0H22A18 18 0 0 1 22 36H0'],
  Q: [52, 'M25 0A25 35 0 1 0 25 70A25 35 0 1 0 25 0M30 52L52 70'],
  R: [42, 'M0 70V0H22A18 18 0 0 1 22 36H0M20 36L42 70'],
  S: [48, 'M44 8C36 -2 4 0 4 18C4 40 46 30 46 52C46 72 10 74 2 62'],
  T: [48, 'M0 0H48M24 0V70'],
  U: [44, 'M0 0V48A22 22 0 0 0 44 48V0'],
  V: [48, 'M0 0L24 70L48 0'],
  W: [64, 'M0 0L16 70L32 14L48 70L64 0'],
  X: [44, 'M0 0L44 70M44 0L0 70'],
  Y: [46, 'M0 0L23 36L46 0M23 36V70'],
  Z: [44, 'M0 0H44L0 70H44'],
};

/** Partículas e palavras de razão social que não viram inicial. */
const IGNORADAS = new Set([
  'DE', 'DA', 'DO', 'DAS', 'DOS', 'E', 'D',
  'ADVOGADO', 'ADVOGADA', 'ADVOGADOS', 'ADVOGADAS', 'ADVOCACIA', 'ASSOCIADOS', 'ASSOCIADAS', 'SOCIEDADE',
]);

function normalizar(nome: string): string {
  return nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
}

/** Iniciais do primeiro e do último nome significativo: "João da Silva" → ["J", "S"]. */
export function iniciais(nome: string): string[] {
  const palavras = normalizar(nome)
    .split(/[^A-Z]+/)
    .filter((p) => p && !IGNORADAS.has(p));
  if (!palavras.length) throw new Error(`não há iniciais em "${nome}"`);
  const primeira = palavras[0]![0]!;
  return palavras.length === 1 ? [primeira] : [primeira, palavras.at(-1)![0]!];
}

/** FNV-1a de 32 bits sobre o nome normalizado. */
function hashNome(nome: string): number {
  let h = 0x811c9dc5;
  for (const c of normalizar(nome).trim().replace(/\s+/g, ' ')) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Escolha estável: cada `k` usa uma faixa de bits diferente do hash. */
function escolher<T>(opcoes: readonly T[], h: number, k: number): T {
  return opcoes[(h >>> (k * 5)) % opcoes.length]!;
}

const n2 = (n: number) => Math.round(n * 100) / 100;

function traco(d: string, x: number, y: number, s: number, tamanho: [number, number], espessura: number): Traco {
  const posicao: [number, number, number] = [n2(x), n2(y), n2(s)];
  const atributos: Traco['atributos'] = { d, 'stroke-width': n2(espessura / posicao[2]), pathLength: 1 };
  if (posicao.join() !== '0,0,1') atributos.transform = `translate(${posicao[0]} ${posicao[1]}) scale(${posicao[2]})`;
  return { d, posicao, tamanho, espessura, atributos };
}

/** Letras lado a lado (com `passo` entre elas, negativo = sobrepostas), centradas em (cx, cy). */
function linha(letras: string[], s: number, passo: number, cx: number, cy: number, desnivel: number, espessura: number) {
  const larguras = letras.map((l) => LETRAS[l]![0]);
  const total = larguras.reduce((a, b) => a + b, 0) + passo * (letras.length - 1);
  let x = cx - (total * s) / 2;
  const y = cy - ((ALTURA + Math.abs(desnivel)) * s) / 2;
  return letras.map((l, i) => {
    const [w, d] = LETRAS[l]!;
    const dy = i === 0 ? Math.max(0, -desnivel) : Math.max(0, desnivel);
    const t = traco(d, x, y + dy * s, s, [w, ALTURA], espessura);
    x += (w + passo) * s;
    return t;
  });
}

function larguraLinha(letras: string[], passo: number): number {
  return letras.reduce((a, l) => a + LETRAS[l]![0], 0) + passo * (letras.length - 1);
}

const MOLDURAS: [d: string, borda: number, interno: [number, number]][] = [
  ['M50 4A46 46 0 0 1 50 96A46 46 0 0 1 50 4', 96, [60, 50]], // círculo
  ['M6 6H94V94H6Z', 94, [70, 58]], // quadrado
  ['M50 3L97 50L50 97L3 50Z', 97, [44, 38]], // losango
  ['M30 5H70L95 30V70L70 95H30L5 70V30Z', 95, [66, 56]], // octógono
];

/** Gera o monograma de `nome` na composição `estilo`. */
export function gerarMonograma(nome: string, estilo: EstiloMonograma): Monograma {
  const letras = iniciais(nome);
  const h = hashNome(nome);
  const espessura = escolher([4, 5, 6], h, 0);
  const tracos: Traco[] = [];

  if (estilo === 'entrelacado') {
    // Sobreposição e desnível variam com o nome; tudo cabe em 84 × 84.
    const menor = Math.min(...letras.map((l) => LETRAS[l]![0]));
    // Letra estreita (I) some se for sobreposta; nesse caso só encosta.
    const passo = menor < 30 ? 4 : -escolher([0.3, 0.4, 0.5], h, 1) * menor;
    const desnivel = letras.length > 1 ? escolher([-8, 0, 8], h, 2) : 0;
    const s = Math.min(1, 84 / larguraLinha(letras, passo), 84 / (ALTURA + Math.abs(desnivel)));
    tracos.push(...linha(letras, s, passo, 50, 50, desnivel, espessura));
  } else if (estilo === 'empilhado') {
    // Uma letra sobre a outra, separadas por um filete com ornamento variável.
    const s = escolher([0.46, 0.5], h, 1);
    const meia = escolher([12, 20, 28], h, 2);
    // Sem ornamento de ponto: sobre O/U/A ele se lê como trema.
    const ornamento = escolher(['filete', 'losango'], h, 3);
    const vao = 9;
    const blocos = letras.length;
    const altura = blocos * ALTURA * s + vao * 2 * (blocos > 1 ? 1 : 0.5);
    let y = 50 - altura / 2;
    letras.forEach((l, i) => {
      if (i > 0) y += vao * 2;
      const [w, d] = LETRAS[l]!;
      tracos.push(traco(d, 50 - (w * s) / 2, y, s, [w, ALTURA], espessura));
      y += ALTURA * s;
    });
    const yf = n2(blocos > 1 ? 50 : y + vao);
    const r = 3;
    const d =
      ornamento === 'filete'
        ? `M${50 - meia} ${yf}H${50 + meia}`
        : `M${50 - meia} ${yf}H${50 - r}L50 ${yf - r}L${50 + r} ${yf}L50 ${yf + r}L${50 - r} ${yf}M${50 + r} ${yf}H${50 + meia}`;
    tracos.push(traco(d, 0, 0, 1, [50 + meia, yf + r], espessura * 0.6));
  } else {
    // Iniciais lado a lado dentro de uma moldura escolhida pelo nome.
    const [d, borda, [iw, ih]] = escolher(MOLDURAS, h, 1);
    const passo = 8;
    const s = Math.min(0.6, iw / larguraLinha(letras, passo), ih / ALTURA);
    tracos.push(traco(d, 0, 0, 1, [borda, borda], espessura * 0.6));
    tracos.push(...linha(letras, s, passo, 50, 50, 0, espessura));
  }

  return { viewBox: '0 0 100 100', iniciais: letras, tracos };
}

/**
 * SVG autônomo do monograma. Com `fundo`, ganha um quadrado arredondado atrás
 * (favicon legível em abas claras e escuras).
 */
export function monogramaSvg(
  nome: string,
  estilo: EstiloMonograma,
  { cor = 'currentColor', fundo }: { cor?: string; fundo?: string } = {},
): string {
  const m = gerarMonograma(nome, estilo);
  const paths = m.tracos
    .map(({ atributos: a }) => {
      const transform = a.transform ? ` transform="${a.transform}"` : '';
      return `<path d="${a.d}"${transform} stroke-width="${a['stroke-width']}" pathLength="1"/>`;
    })
    .join('');
  const rect = fundo ? `<rect width="100" height="100" rx="18" fill="${fundo}"/>` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m.viewBox}">${rect}` +
    `<g fill="none" stroke="${cor}" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`
  );
}
