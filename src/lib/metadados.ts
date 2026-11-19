import type { Cliente } from './schema';

/** Tamanho que os buscadores costumam exibir sem cortar. */
export const LIMITE_DESCRICAO = 160;

export interface Metadados {
  titulo: string;
  descricao: string;
}

export function resumir(texto: string, limite: number): string {
  const limpo = texto.replace(/\s+/g, ' ').trim();
  if (limpo.length <= limite) return limpo;
  const corte = limpo.slice(0, limite).lastIndexOf(' ');
  return `${limpo.slice(0, corte > 0 ? corte : limite - 1).replace(/[\s,;:.–—-]+$/, '')}…`;
}

/**
 * Título e descrição da página, derivados do `cliente.json`. Tom informativo:
 * nada de superlativo nem chamariz (Provimento 205/2021).
 */
export function metadados(cliente: Pick<Cliente, 'nome' | 'manifesto' | 'bio' | 'endereco'>): Metadados {
  const { cidade, uf } = cliente.endereco;
  return {
    titulo: `${cliente.nome} · Advocacia em ${cidade}/${uf}`,
    descricao: resumir(cliente.manifesto ?? cliente.bio, LIMITE_DESCRICAO),
  };
}
