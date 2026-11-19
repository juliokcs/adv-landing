import { pathToFileURL } from 'node:url';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { pastaArtigos } from './lib/artigos';

const texto = z.string().trim().min(1);

/**
 * Artigos de `clientes/<CLIENTE>/artigos/*.md`. Frontmatter fora do contrato
 * falha o build. O corpo é Markdown comum, com `##` para os intertítulos.
 *
 * O `base` vai como URL: um caminho absoluto do Windows (`C:\…`) seria lido
 * como esquema de URL pelo loader.
 */
const artigos = defineCollection({
  loader: glob({ pattern: '*.md', base: pathToFileURL(pastaArtigos(process.env.CLIENTE ?? '')) }),
  schema: z.strictObject({
    titulo: texto,
    // Resumo na seção e no topo do artigo; a meta description o corta em 160 caracteres.
    resumo: texto,
    data: z.coerce.date(),
    atualizado: z.coerce.date().optional(),
    // Sem autor, o artigo é assinado pelo próprio cliente (nome e OAB).
    autor: texto.optional(),
  }),
});

export const collections = { artigos };
