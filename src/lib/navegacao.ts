import type { Secao } from './schema';

export interface LinkNavegacao {
  href: `#${Secao}`;
  rotulo: string;
}

/**
 * Rótulo de cada seção no cabeçalho; `null` fica fora da navegação (o hero é o
 * topo da página e o manifesto é uma frase, não um destino). O `satisfies`
 * obriga a decidir o rótulo de toda seção nova do schema.
 */
const ROTULOS = {
  hero: null,
  manifesto: null,
  sobre: 'Sobre',
  areas: 'Atuação',
  'como-funciona': 'Como funciona',
  diferenciais: 'Forma de trabalho',
  equipe: 'Equipe',
  artigos: 'Artigos',
  faq: 'Dúvidas',
  depoimentos: 'Depoimentos',
  localizacao: 'Endereço',
  contato: 'Contato',
} as const satisfies Record<Secao, string | null>;

/** Links das seções renderizadas, na ordem da página. */
export function linksNavegacao(secoes: readonly Secao[]): LinkNavegacao[] {
  return secoes.flatMap((secao) => {
    const rotulo = ROTULOS[secao];
    return rotulo ? [{ href: `#${secao}` as const, rotulo }] : [];
  });
}
