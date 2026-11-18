/**
 * Fotos citadas no `cliente.json` (retrato, escritório e equipe), resolvidas em
 * `clientes/<slug>/fotos/`. O plugin de montagem (`src/temas/index.ts`) gera
 * `virtual:adv/fotos` com um import estático para cada uma, e o `astro:assets`
 * produz AVIF/WebP. Foto que está na pasta mas não é citada não entra no build.
 * Roda no Node (config e testes), não no navegador.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ_CLIENTES, type ClienteCarregado } from './cliente';
import { ErroCliente } from './schema';

export type ClienteFotos = Pick<ClienteCarregado, 'slug' | 'fotos' | 'equipe'>;

/** Nome do arquivo → caminho absoluto, uma entrada por arquivo citado. */
export function resolverFotos(
  cliente: ClienteFotos,
  raiz = RAIZ_CLIENTES,
  existe: (arquivo: string) => boolean = existsSync,
): Map<string, string> {
  const citadas = [cliente.fotos.retrato, cliente.fotos.escritorio, ...cliente.equipe.map((p) => p.foto)];
  const fotos = new Map<string, string>();
  for (const foto of citadas) {
    if (!foto || fotos.has(foto.arquivo)) continue;
    const caminho = join(raiz, cliente.slug, 'fotos', foto.arquivo);
    if (!existe(caminho)) {
      throw new ErroCliente(
        `Foto não encontrada: clientes/${cliente.slug}/fotos/${foto.arquivo}. Confira o nome do arquivo no cliente.json.`,
      );
    }
    fotos.set(foto.arquivo, caminho);
  }
  return fotos;
}
