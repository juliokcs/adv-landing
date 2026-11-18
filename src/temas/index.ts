/**
 * Registro de temas e montagem das seções, em tempo de build. Um plugin do Vite
 * (ligado em `astro.config.mjs`) expõe dois módulos virtuais com imports
 * estáticos só do que o cliente escolheu:
 *
 * - `virtual:adv/tema`: o `DefinicaoTema` de `src/temas/<cliente.tema>/`.
 * - `virtual:adv/secoes`: `[secao, Componente][]` na ordem de `cliente.secoes`.
 *
 * Import dinâmico não serve: o Astro empacota o CSS de todo componente
 * alcançável pelo grafo de módulos, mesmo que nunca seja renderizado.
 * Este arquivo roda no Node (config e testes), não no navegador.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { ErroCliente, type Cliente, type Secao } from '../lib/schema';

const SRC = fileURLToPath(new URL('..', import.meta.url));

const TEMA = 'virtual:adv/tema';
const SECOES = 'virtual:adv/secoes';

export function arquivoTema(tema: string, existe: (arquivo: string) => boolean = existsSync): string {
  const arquivo = join(SRC, 'temas', tema, 'index.ts');
  if (!existe(arquivo)) throw new ErroCliente(`O tema "${tema}" ainda não existe em src/temas/${tema}/.`);
  return arquivo;
}

/**
 * Arquivo de cada seção ligada, na ordem do cliente: a variante do tema, se
 * houver, senão o componente padrão. Seção fora da lista nem é procurada.
 */
export function resolverSecoes(
  tema: string,
  secoes: readonly Secao[],
  existe: (arquivo: string) => boolean = existsSync,
): { resolvidas: [Secao, string][]; faltando: Secao[] } {
  const resolvidas: [Secao, string][] = [];
  const faltando: Secao[] = [];
  for (const secao of secoes) {
    const arquivo = [join(SRC, 'temas', tema, 'secoes', `${secao}.astro`), join(SRC, 'secoes', `${secao}.astro`)].find(
      (a) => existe(a),
    );
    if (arquivo) resolvidas.push([secao, arquivo]);
    else faltando.push(secao);
  }
  return { resolvidas, faltando };
}

const importavel = (arquivo: string) => JSON.stringify(arquivo.replaceAll('\\', '/'));

export function montagem(cliente: Pick<Cliente, 'tema' | 'secoes'>): Plugin {
  const tema = arquivoTema(cliente.tema);
  const { resolvidas, faltando } = resolverSecoes(cliente.tema, cliente.secoes);
  if (faltando.length) console.warn(`[adv] seções sem componente, ignoradas: ${faltando.join(', ')}`);

  return {
    name: 'adv:montagem',
    resolveId: (id) => (id === TEMA || id === SECOES ? `\0${id}` : undefined),
    load(id) {
      if (id === `\0${TEMA}`) return `export { default } from ${importavel(tema)};`;
      if (id !== `\0${SECOES}`) return undefined;
      const imports = resolvidas.map(([, arquivo], i) => `import S${i} from ${importavel(arquivo)};`);
      const lista = resolvidas.map(([secao], i) => `[${JSON.stringify(secao)}, S${i}]`);
      return `${imports.join('\n')}\nexport default [${lista.join(', ')}];`;
    },
  };
}
