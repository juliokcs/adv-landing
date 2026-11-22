import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ErroCliente, conferirDonoDoTema, validarCliente, type Cliente } from './schema';

export type ClienteCarregado = Cliente & { slug: string };

export const RAIZ_CLIENTES = resolve(process.cwd(), 'clientes');

/**
 * Lê `clientes/<slug>/cliente.json` e valida contra o schema.
 * Sem argumento, usa a variável de ambiente `CLIENTE`.
 */
export function carregarCliente(slug = process.env.CLIENTE ?? '', raiz = RAIZ_CLIENTES): ClienteCarregado {
  if (!slug) throw new ErroCliente('Cliente não informado: defina CLIENTE=<slug> (ex.: CLIENTE=exemplo npm run dev).');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new ErroCliente(`slug inválido: "${slug}". Use letras minúsculas, números e hífens.`);
  }

  const arquivo = join(raiz, slug, 'cliente.json');
  if (!existsSync(arquivo)) {
    const disponiveis = existsSync(raiz)
      ? readdirSync(raiz, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
      : [];
    throw new ErroCliente(
      `Cliente "${slug}" não encontrado em ${arquivo}. Disponíveis: ${disponiveis.join(', ') || 'nenhum'}.`,
    );
  }

  let dados: unknown;
  try {
    dados = JSON.parse(readFileSync(arquivo, 'utf8'));
  } catch (erro) {
    throw new ErroCliente(`JSON inválido em ${arquivo}: ${(erro as Error).message}`);
  }

  const cliente = validarCliente(dados, arquivo);
  conferirDonoDoTema(cliente.tema, slug);
  return { ...cliente, slug };
}
