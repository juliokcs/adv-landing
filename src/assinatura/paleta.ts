/**
 * Paleta da assinatura: parte da cor de destaque do cliente (ou de um matiz
 * derivado do nome) e dos tokens do tema, deriva os tons em OKLCH e corrige a
 * luminosidade de qualquer tom que fique abaixo do contraste AA.
 *
 * Todo par de texto sai com pelo menos 4,5:1, o que cobre também o texto grande
 * (3:1). A correção mexe só na luminosidade, então o matiz da marca se mantém.
 */

import { escolher, hashNome } from './semente';

/** Contraste mínimo do WCAG 2 (AA) para texto normal e para texto grande. */
export const AA_TEXTO = 4.5;
export const AA_TEXTO_GRANDE = 3;

export interface Oklch {
  /** Luminosidade, 0 a 1. */
  l: number;
  /** Croma, a partir de 0. */
  c: number;
  /** Matiz, em graus. */
  h: number;
}

/** Tokens de cor que cada tema fornece. */
export interface TokensPaleta {
  fundo: string;
  texto: string;
  /**
   * Luminosidade e croma do destaque quando o matiz vem do nome. Com `matiz`,
   * o nome escolhe dentro dessa faixa (em graus) em vez do círculo inteiro.
   * Com `tintas`, o nome escolhe uma delas (matiz em graus) e a desloca até
   * ±6°: famílias de cor bem separadas, em vez de tons vizinhos de uma faixa.
   */
  destaque: { l: number; c: number; matiz?: [number, number]; tintas?: readonly number[] };
  /** Luminosidade e croma da primária quando o cliente não informa a cor. */
  primaria: { l: number; c: number };
}

export interface CoresCliente {
  nome: string;
  destaque?: string | undefined;
  primaria?: string | undefined;
}

export type Paleta = Record<
  | '--cor-fundo'
  | '--cor-superficie'
  | '--cor-texto'
  | '--cor-texto-suave'
  | '--cor-destaque'
  | '--cor-sobre-destaque'
  | '--cor-primaria'
  | '--cor-sobre-primaria',
  string
>;

// --- Conversões (OKLab de Björn Ottosson, sRGB do WCAG) ---------------------

const paraLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const paraGama = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function hexParaLinear(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => paraLinear(v / 255)) as [number, number, number];
}

export function hexParaOklch(hex: string): Oklch {
  const [r, g, b] = hexParaLinear(hex);
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h };
}

/** sRGB com gama, sem limitar ao intervalo 0–1 (para testar o gamut). */
function oklchParaRgb({ l, c, h }: Oklch): [number, number, number] {
  const rad = (h * Math.PI) / 180;
  const A = c * Math.cos(rad);
  const B = c * Math.sin(rad);
  const l3 = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m3 = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s3 = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ].map(paraGama) as [number, number, number];
}

const noGamut = (rgb: number[]) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

/** Converte para hex; fora do gamut sRGB, reduz o croma mantendo L e matiz. */
export function oklchParaHex(cor: Oklch): string {
  const l = Math.min(1, Math.max(0, cor.l));
  let rgb = oklchParaRgb({ ...cor, l });
  if (!noGamut(rgb)) {
    let [baixo, alto] = [0, cor.c];
    for (let i = 0; i < 24; i++) {
      const meio = (baixo + alto) / 2;
      if (noGamut(oklchParaRgb({ ...cor, l, c: meio }))) baixo = meio;
      else alto = meio;
    }
    rgb = oklchParaRgb({ ...cor, l, c: baixo });
  }
  return `#${rgb
    .map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

// --- Contraste ---------------------------------------------------------------

function luminancia(hex: string): number {
  const [r, g, b] = hexParaLinear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste do WCAG 2 entre duas cores hex. */
export function contraste(a: string, b: string): number {
  const [la, lb] = [luminancia(a), luminancia(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const contrasteMinimo = (cor: string, fundos: string[]) => Math.min(...fundos.map((f) => contraste(cor, f)));

/**
 * Devolve `cor` em hex com contraste ≥ `alvo` contra todos os `fundos`,
 * mexendo só na luminosidade e o mínimo possível. Tenta primeiro afastar a cor
 * dos fundos (escurecer sobre fundo claro); se não der, tenta o outro sentido.
 */
export function ajustar(cor: Oklch, fundos: string[], alvo = AA_TEXTO): string {
  const original = oklchParaHex(cor);
  if (contrasteMinimo(original, fundos) >= alvo) return original;

  // Acima de 0,179 de luminância, o preto contrasta mais que o branco.
  const fundoClaro = luminancia(fundos[0]!) > 0.179;
  for (const extremo of fundoClaro ? [0, 1] : [1, 0]) {
    const em = (l: number) => oklchParaHex({ ...cor, l });
    if (contrasteMinimo(em(extremo), fundos) < alvo) continue;
    // Busca binária: `alto` sempre passa, `baixo` é o lado da cor original.
    let [baixo, alto] = [cor.l, extremo];
    for (let i = 0; i < 24; i++) {
      const meio = (baixo + alto) / 2;
      if (contrasteMinimo(em(meio), fundos) >= alvo) alto = meio;
      else baixo = meio;
    }
    return em(alto);
  }
  throw new Error(`não há tom de ${original} com contraste ${alvo}:1 contra ${fundos.join(', ')}`);
}

// --- Paleta ------------------------------------------------------------------

/** Matiz estável derivado do nome, em graus. */
export const matizDoNome = (nome: string) => hashNome(nome) % 360;

function matizNaFaixa(nome: string, [de, ate]: [number, number] = [0, 360]): number {
  return de + (matizDoNome(nome) / 360) * (ate - de);
}

/** Uma das `tintas`, deslocada até ±6° por outra faixa de bits do hash. */
function matizDaTinta(nome: string, tintas: readonly number[]): number {
  const h = hashNome(nome);
  return (escolher(tintas, h, 3) + ((h >>> 20) % 13) - 6 + 360) % 360;
}

function matizDerivado(nome: string, destaque: TokensPaleta['destaque']): number {
  return destaque.tintas?.length ? matizDaTinta(nome, destaque.tintas) : matizNaFaixa(nome, destaque.matiz);
}

export function gerarPaleta(cores: CoresCliente, tokens: TokensPaleta): Paleta {
  const fundo = tokens.fundo.toLowerCase();
  const destaqueBase = cores.destaque
    ? hexParaOklch(cores.destaque.toLowerCase())
    : { l: tokens.destaque.l, c: tokens.destaque.c, h: matizDerivado(cores.nome, tokens.destaque) };

  // Superfície: um passo do fundo em direção ao texto, levemente tingida pelo matiz.
  const fundoOk = hexParaOklch(fundo);
  const passo = luminancia(fundo) > 0.179 ? -0.03 : 0.04;
  const superficie = oklchParaHex({ l: fundoOk.l + passo, c: Math.max(fundoOk.c, 0.008), h: destaqueBase.h });
  const fundos = [fundo, superficie];

  const textoOk = hexParaOklch(tokens.texto.toLowerCase());
  const texto = ajustar(textoOk, fundos);
  // Texto suave: 40% do caminho entre texto e fundo, depois corrigido para o AA.
  const textoSuave = ajustar({ ...textoOk, l: textoOk.l + (fundoOk.l - textoOk.l) * 0.4 }, fundos);

  // O destaque serve como texto sobre o fundo e como preenchimento com texto na cor do fundo.
  const destaque = ajustar(destaqueBase, fundos);

  const primariaBase = cores.primaria
    ? hexParaOklch(cores.primaria.toLowerCase())
    : { ...tokens.primaria, h: destaqueBase.h };
  const primariaHex = oklchParaHex(primariaBase);
  // Texto sobre a primária: fundo ou texto do tema, o que contrastar mais.
  const sobrePrimaria = contraste(fundo, primariaHex) >= contraste(texto, primariaHex) ? fundo : texto;
  const primaria = ajustar(primariaBase, [sobrePrimaria]);

  return {
    '--cor-fundo': fundo,
    '--cor-superficie': superficie,
    '--cor-texto': texto,
    '--cor-texto-suave': textoSuave,
    '--cor-destaque': destaque,
    '--cor-sobre-destaque': fundo,
    '--cor-primaria': primaria,
    '--cor-sobre-primaria': sobrePrimaria,
  };
}

/** Declarações para um atributo `style` ou um bloco `:root`. */
export function paletaCss(paleta: Paleta): string {
  return Object.entries(paleta)
    .map(([nome, valor]) => `${nome}: ${valor};`)
    .join(' ');
}
