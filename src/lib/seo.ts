import type { Cliente } from './schema';

/**
 * SEO local: JSON-LD do escritório e `robots.txt`. A imagem OG é gerada em
 * `src/pages/og.png.ts`.
 *
 * O escritório é um `LegalService` (o tipo `Attorney` do schema.org está
 * obsoleto em favor dele). Quem advoga entra como `Person` com a inscrição na
 * OAB em `identifier`: o próprio cliente quando atua sozinho, a equipe quando
 * houver. Nada de avaliação, preço ou faixa de honorários (Provimento 205/2021).
 */

/** Caminho da imagem Open Graph, 1200×630. */
export const CAMINHO_OG = '/og.png';
export const TAMANHO_OG = { largura: 1200, altura: 630 } as const;

type Dados = Pick<
  Cliente,
  'nome' | 'oab' | 'cnpj' | 'bio' | 'areas' | 'endereco' | 'email' | 'telefone' | 'whatsapp' | 'redes' | 'equipe'
>;

const inscricao = (oab: Cliente['oab']) => ({
  '@type': 'PropertyValue',
  propertyID: `OAB/${oab.uf}`,
  value: oab.numero,
});

/** `@graph` com o `LegalService` e quem advoga nele, pronto para `JSON.stringify`. */
export function dadosEstruturados(cliente: Dados, site: URL) {
  const id = new URL('/#escritorio', site).href;
  const { endereco } = cliente;
  const pessoas = cliente.equipe.length
    ? cliente.equipe.map((m) => ({
        '@type': 'Person',
        name: m.nome,
        jobTitle: m.cargo,
        ...(m.oab && { identifier: inscricao(m.oab) }),
        ...(m.areas?.length && { knowsAbout: m.areas }),
        worksFor: { '@id': id },
      }))
    : [{ '@type': 'Person', name: cliente.nome, identifier: inscricao(cliente.oab), worksFor: { '@id': id } }];
  const redes = Object.values(cliente.redes).filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LegalService',
        '@id': id,
        name: cliente.nome,
        description: cliente.bio,
        url: new URL('/', site).href,
        image: new URL(CAMINHO_OG, site).href,
        email: cliente.email,
        telephone: cliente.telefone ?? `+${cliente.whatsapp}`,
        ...(cliente.cnpj && { taxID: cliente.cnpj }),
        identifier: inscricao(cliente.oab),
        address: {
          '@type': 'PostalAddress',
          streetAddress: [`${endereco.logradouro}, ${endereco.numero}`, endereco.complemento].filter(Boolean).join(', '),
          addressLocality: endereco.cidade,
          addressRegion: endereco.uf,
          postalCode: endereco.cep,
          addressCountry: 'BR',
        },
        areaServed: { '@type': 'City', name: `${endereco.cidade}/${endereco.uf}` },
        knowsAbout: cliente.areas.map((a) => a.titulo),
        ...(redes.length && { sameAs: redes }),
      },
      ...pessoas,
    ],
  };
}

/** JSON para `<script type="application/ld+json">`; `<` escapado para um texto com "</script>" não fechar a tag. */
export function jsonLd(dados: unknown): string {
  return JSON.stringify(dados).replaceAll('<', '\\u003c');
}

export function robotsTxt(site: URL): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n`;
}
