import { readdirSync, readFileSync } from 'node:fs';
import { z } from 'zod';
import { blocoTexto, itemArea, itemFaq } from './schema.ts';

/**
 * Biblioteca de textos-base por área de atuação (`src/conteudo/areas/*.json`).
 * O `novo-cliente` parte destes textos; o cliente revisa e ajusta no `cliente.json`.
 */

export const areaModeloSchema = itemArea.extend({
  // Trechos em texto normalizado (minúsculo, sem acento) que identificam a área no título digitado.
  chaves: z.array(z.string().regex(/^[a-z ]+$/, 'chave em minúsculas e sem acento')).min(1),
  descricao: itemArea.shape.titulo,
  servicos: z.array(itemArea.required()).min(3),
  etapas: z.array(blocoTexto).min(3).max(5),
  faq: z.array(itemFaq).min(3),
});

export type AreaModelo = z.output<typeof areaModeloSchema> & { id: string };

const PASTA = new URL('../conteudo/areas/', import.meta.url);

/** Lê e valida todas as áreas da biblioteca, em ordem alfabética do arquivo. */
export function carregarBiblioteca(pasta: URL = PASTA): AreaModelo[] {
  return readdirSync(pasta)
    .filter((nome) => nome.endsWith('.json'))
    .sort()
    .map((nome) => {
      const id = nome.replace(/\.json$/, '');
      const resultado = areaModeloSchema.safeParse(JSON.parse(readFileSync(new URL(nome, pasta), 'utf8')));
      if (!resultado.success) throw new Error(`src/conteudo/areas/${nome} inválido: ${z.prettifyError(resultado.error)}`);
      return { id, ...resultado.data };
    });
}

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Área da biblioteca que corresponde ao título digitado ("Trabalhista", "Direito Penal"), se houver. */
export function encontrarArea(titulo: string, biblioteca: AreaModelo[]): AreaModelo | undefined {
  const alvo = normalizar(titulo);
  return biblioteca.find((area) => area.chaves.some((chave) => alvo.includes(chave)));
}
