/**
 * Fontes self-hosted (Fontsource). Só o subset latin entra no build: cobre todo o
 * português e evita baixar cirílico, grego e vietnamita. O Vite copia cada woff2
 * para `/_astro/` com hash, e a mesma URL serve ao `@font-face` e ao preload,
 * condição para o navegador reaproveitar o arquivo pré-carregado.
 */
import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import sourceSerifLatin from '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2?url';

/** Faixa `latin` do Fontsource (Basic Latin, Latin-1 e pontuação geral). */
export const UNICODE_LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

export interface Fonte {
  familia: string;
  url: string;
  /** Faixa de pesos do arquivo variável. */
  peso: string;
  estilo?: 'normal' | 'italic';
  /** Pré-carregar só o que aparece na primeira dobra. */
  preload: boolean;
}

/** Par neutro do layout base; cada tema troca pelo seu (#11). */
export const FONTES_BASE: Fonte[] = [
  { familia: 'Source Serif 4 Variable', url: sourceSerifLatin, peso: '200 900', preload: true },
  { familia: 'Inter Variable', url: interLatin, peso: '100 900', preload: true },
];

export function fontFaceCss(fontes: Fonte[]): string {
  return fontes
    .map(
      (f) =>
        `@font-face{font-family:'${f.familia}';font-style:${f.estilo ?? 'normal'};font-display:swap;` +
        `font-weight:${f.peso};src:url(${f.url}) format('woff2');unicode-range:${UNICODE_LATIN}}`,
    )
    .join('');
}
