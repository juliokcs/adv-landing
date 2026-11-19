import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ_CLIENTES } from './cliente';

/** Artigos do cliente: um `.md` por artigo, com o nome do arquivo como slug da URL. */
export function pastaArtigos(slug: string, raiz = RAIZ_CLIENTES): string {
  return join(raiz, slug, 'artigos');
}

/** Há ao menos um artigo? Sem artigos, a seção sai da página e da navegação. */
export function temArtigos(slug: string, raiz = RAIZ_CLIENTES): boolean {
  const pasta = pastaArtigos(slug, raiz);
  return existsSync(pasta) && readdirSync(pasta).some((arquivo) => arquivo.endsWith('.md'));
}

/** Mais recente primeiro; empate (mesma data) em ordem alfabética do título. */
export function ordenarArtigos<T extends { data: { data: Date; titulo: string } }>(artigos: readonly T[]): T[] {
  return [...artigos].sort(
    (a, b) => b.data.data.getTime() - a.data.data.getTime() || a.data.titulo.localeCompare(b.data.titulo, 'pt-BR'),
  );
}

// Datas do frontmatter são meia-noite UTC; em outro fuso, o dia exibido voltaria um.
const formatoData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });

/** "15 de setembro de 2026". */
export function formatarData(data: Date): string {
  return formatoData.format(data);
}

/** `AAAA-MM-DD`, para o atributo `datetime` e o schema.org. */
export function dataIso(data: Date): string {
  return data.toISOString().slice(0, 10);
}

export interface DadosSchemaArtigo {
  titulo: string;
  resumo: string;
  data: Date;
  atualizado?: Date;
  autor: string;
  editor: string;
  url?: string;
}

/** JSON-LD `Article` da página do artigo, pronto para um `<script type="application/ld+json">`. */
export function schemaArtigo(a: DadosSchemaArtigo): string {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.titulo,
    description: a.resumo,
    datePublished: dataIso(a.data),
    dateModified: dataIso(a.atualizado ?? a.data),
    inLanguage: 'pt-BR',
    author: { '@type': 'Person', name: a.autor },
    publisher: { '@type': 'Organization', name: a.editor },
    ...(a.url && { mainEntityOfPage: a.url, url: a.url }),
  };
  // `<` escapado: um título com "</script>" não pode fechar a tag.
  return JSON.stringify(schema).replaceAll('<', '\\u003c');
}
