/**
 * Padrão gráfico de fundo derivado do nome: um ladrilho SVG pequeno, só com
 * traço fino, que se repete atrás das seções. A família (uma por tema) define
 * o desenho; o hash do nome define espaçamentos, proporções e detalhes.
 */

import { escolher, hashNome, n2 } from './semente';

export const FAMILIAS_PADRAO = ['filetes', 'grade', 'losangos', 'ondas'] as const;
export type FamiliaPadrao = (typeof FAMILIAS_PADRAO)[number];

/**
 * Opacidade do padrão sobre o fundo. Baixa o bastante para o contraste do
 * texto continuar dentro do AA (o padrão é decorativo, nunca carrega conteúdo).
 */
export const OPACIDADE_PADRAO = 0.06;

export interface Padrao {
  familia: FamiliaPadrao;
  /** Tamanho do ladrilho, em px CSS. */
  largura: number;
  altura: number;
  d: string;
  /** Espessura do traço, em px CSS. */
  espessura: number;
}

/** Ponto desenhado como traço de comprimento zero com ponta redonda. */
const ponto = (x: number, y: number) => `M${n2(x)} ${n2(y)}h0`;

/**
 * Gera o ladrilho de `nome` na `familia`. Linhas que cruzam a borda passam do
 * ladrilho para as emendas não aparecerem quando ele se repete.
 */
export function gerarPadrao(nome: string, familia: FamiliaPadrao): Padrao {
  const h = hashNome(nome);

  if (familia === 'filetes') {
    // Fios de página editorial: pauta horizontal, colunas de texto ou hachura
    // de gravura; simples ou duplos (a hachura é sempre simples).
    const passo = escolher([20, 28, 36], h, 0);
    const duplo = escolher([false, true], h, 1);
    const espessura = escolher([0.75, 1], h, 2);
    const orientacao = escolher(['pauta', 'coluna', 'hachura'] as const, h, 4);
    const meio = passo / 2;
    if (orientacao === 'hachura') {
      // Diagonais a 45° (x + y = 0, passo, 2·passo); as dos cantos emendam os ladrilhos.
      const d = [0, passo, 2 * passo].map((c) => `M${c + 1} -1L-1 ${c + 1}`).join('');
      return { familia, largura: passo, altura: passo, d, espessura };
    }
    const comprimento = 40;
    let d = `M-1 ${meio}H${comprimento + 1}`;
    if (duplo) d += `M-1 ${meio + 3}H${comprimento + 1}`;
    if (orientacao === 'pauta') return { familia, largura: comprimento, altura: passo, d, espessura };
    d = `M${meio} -1V${comprimento + 1}`;
    if (duplo) d += `M${meio + 3} -1V${comprimento + 1}`;
    return { familia, largura: passo, altura: comprimento, d, espessura };
  }

  if (familia === 'grade') {
    // Grade modular discreta: cruzes, pontos ou linhas contínuas.
    const passo = escolher([28, 36, 44], h, 0);
    const marca = escolher(['cruz', 'ponto', 'linha'] as const, h, 1);
    const c = passo / 2;
    const braco = escolher([3, 4, 5], h, 2);
    const d =
      marca === 'cruz'
        ? `M${c - braco} ${c}H${c + braco}M${c} ${c - braco}V${c + braco}`
        : marca === 'ponto'
          ? ponto(c, c)
          : `M-1 ${c}H${passo + 1}M${c} -1V${passo + 1}`;
    return { familia, largura: passo, altura: passo, d, espessura: marca === 'ponto' ? 2 : 0.75 };
  }

  if (familia === 'losangos') {
    // Treliça diagonal; a proporção do losango e o ponto central variam.
    const largura = escolher([24, 32, 40], h, 0);
    const altura = n2(largura * escolher([1, 1.5, 2], h, 1));
    let d = `M${-largura} ${-altura}L${2 * largura} ${2 * altura}M${2 * largura} ${-altura}L${-largura} ${2 * altura}`;
    if (escolher([false, true], h, 2)) {
      d += ponto(largura / 2, 0) + ponto(largura / 2, altura) + ponto(0, altura / 2) + ponto(largura, altura / 2);
    }
    return { familia, largura, altura, d, espessura: 0.75 };
  }

  // Ondas suaves e periódicas: comprimento, amplitude e entrelinha variam.
  const largura = escolher([48, 64, 80], h, 0);
  const amplitude = escolher([3, 4, 6], h, 1);
  const altura = escolher([16, 20, 24], h, 2);
  const y = altura / 2;
  const meia = largura / 2;
  let d = `M${-largura} ${y}Q${-largura + meia / 2} ${y - amplitude} ${-meia} ${y}`;
  for (let x = 0; x <= 2 * largura; x += meia) d += `T${x} ${y}`;
  return { familia, largura, altura, d, espessura: 1 };
}

/** Ladrilho SVG autônomo (traço preto; a cor vem do CSS via máscara). */
export function padraoSvg(nome: string, familia: FamiliaPadrao): string {
  const p = gerarPadrao(nome, familia);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${p.largura}" height="${p.altura}">` +
    `<path d="${p.d}" fill="none" stroke="#000" stroke-width="${p.espessura}" stroke-linecap="round"/></svg>`
  );
}

/** Data URI do ladrilho, para `mask-image` ou `background-image`. */
export function padraoUrl(nome: string, familia: FamiliaPadrao): string {
  return `data:image/svg+xml,${encodeURIComponent(padraoSvg(nome, familia))}`;
}
