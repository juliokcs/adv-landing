/**
 * Composição do hero do Clássico Editorial, escolhida pelo nome como o resto
 * da assinatura: dois clientes no mesmo tema não abrem com a mesma página.
 *
 * - `margem`: monograma na coluna de margem à esquerda, tese à direita.
 * - `espelho`: tese à esquerda, monograma à direita.
 * - `frontispicio`: monograma ao alto e tese centrada, como folha de rosto.
 */
import { escolher, hashNome } from '../../assinatura/semente';

export const COMPOSICOES_HERO = ['margem', 'espelho', 'frontispicio'] as const;
export type ComposicaoHero = (typeof COMPOSICOES_HERO)[number];

// Faixa de bits 5: as faixas 0 a 4 já decidem monograma, padrão e tinta.
export const composicaoDoHero = (nome: string): ComposicaoHero => escolher(COMPOSICOES_HERO, hashNome(nome), 5);
