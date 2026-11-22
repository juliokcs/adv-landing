import { describe, expect, it } from 'vitest';
import { carregarCliente } from './cliente';
import { arquivoFonte, svgOg } from './og';
import { dadosEstruturados, jsonLd, robotsTxt } from './seo';
import { TODOS_TEMAS } from './schema';

const site = new URL('https://exemplo.adv.br');
const cliente = carregarCliente('exemplo');

describe('dadosEstruturados', () => {
  const { '@graph': [escritorio, ...pessoas] } = dadosEstruturados(cliente, site) as { '@graph': Record<string, any>[] };

  it('descreve o escritório como LegalService com endereço, áreas e OAB', () => {
    expect(escritorio['@type']).toBe('LegalService');
    expect(escritorio.address).toMatchObject({ addressLocality: 'Belo Horizonte', addressRegion: 'MG', addressCountry: 'BR' });
    expect(escritorio.knowsAbout).toEqual(cliente.areas.map((a) => a.titulo));
    expect(escritorio.identifier).toEqual({ '@type': 'PropertyValue', propertyID: 'OAB/MG', value: '98.765' });
    expect(escritorio.image).toBe('https://exemplo.adv.br/og.png');
    expect(escritorio.taxID).toBe(cliente.cnpj);
  });

  it('sem equipe, quem advoga é o próprio cliente, ligado ao escritório', () => {
    expect(pessoas).toEqual([
      expect.objectContaining({ '@type': 'Person', name: cliente.nome, worksFor: { '@id': escritorio['@id'] } }),
    ]);
  });

  it('com equipe, cada integrante vira uma pessoa com cargo e OAB', () => {
    const equipe = [{ nome: 'Rui Lima', cargo: 'Sócio', oab: { numero: '1234', uf: 'SP' as const } }];
    const { '@graph': grafo } = dadosEstruturados({ ...cliente, equipe }, site) as { '@graph': Record<string, any>[] };
    expect(grafo.slice(1)).toEqual([
      expect.objectContaining({ name: 'Rui Lima', jobTitle: 'Sócio', identifier: expect.objectContaining({ propertyID: 'OAB/SP' }) }),
    ]);
  });

  it('não traz avaliação nem preço (Provimento 205/2021)', () => {
    const texto = JSON.stringify(dadosEstruturados(cliente, site));
    expect(texto).not.toMatch(/aggregateRating|review|priceRange|offers/);
  });
});

describe('jsonLd', () => {
  it('não deixa texto fechar a tag script', () => {
    expect(jsonLd({ nome: '</script>' })).not.toContain('</script>');
  });
});

describe('robotsTxt', () => {
  it('libera tudo e aponta o sitemap do cliente', () => {
    expect(robotsTxt(site)).toBe('User-agent: *\nAllow: /\n\nSitemap: https://exemplo.adv.br/sitemap-index.xml\n');
  });
});

describe('imagem OG', () => {
  it.each(TODOS_TEMAS)('encontra o woff2 das fontes do tema %s', async (id) => {
    const { default: tema } = await import(`../temas/${id}/index.ts`);
    for (const fonte of tema.fontes) expect(arquivoFonte(fonte)).toMatch(/-latin-[a-z]+-normal\.woff2$/);
  });

  it('gera SVG 1200×630 com o texto em contorno, sem depender de fonte instalada', () => {
    const svg = svgOg({
      nome: 'Maria Aparecida de Albuquerque Teles Fontoura',
      oab: 'OAB/MG 98.765',
      local: 'Advocacia em Belo Horizonte/MG',
      monograma: 'entrelacado',
      fontes: [{ familia: 'Cormorant Garamond Variable', url: '', peso: '300 700', preload: true }],
      cores: { fundo: '#f8f4ea', texto: '#1b1a1f', suave: '#555555', destaque: '#8a6a1f' },
    });
    expect(svg).toMatch(/^<svg [^>]*width="1200" height="630"/);
    expect(svg).not.toContain('<text');
    expect(svg.match(/<path d="M/g)?.length).toBeGreaterThanOrEqual(2);
  });
});
