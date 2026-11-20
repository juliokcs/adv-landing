import { describe, expect, it } from 'vitest';
import { FAMILIAS_PADRAO, OPACIDADE_PADRAO, gerarPadrao, padraoSvg, padraoUrl } from './padrao';

const NOMES = ['Marina Teles', 'Mário Tavares', 'Míriam Torres', 'Marcos Toledo', 'Maria Teixeira', 'Souza & Ribeiro Advogados'];

describe('gerarPadrao', () => {
  it('tem quatro famílias, uma por tema', () => {
    expect(FAMILIAS_PADRAO).toEqual(['filetes', 'grade', 'losangos', 'ondas']);
  });

  it('é determinístico e ignora acentos e espaços extras', () => {
    for (const familia of FAMILIAS_PADRAO) {
      expect(padraoSvg('Érica  Ávila', familia)).toBe(padraoSvg('Erica Avila', familia));
    }
  });

  it('nomes diferentes geram variações dentro da mesma família', () => {
    for (const familia of FAMILIAS_PADRAO) {
      const svgs = new Set(NOMES.map((n) => padraoSvg(n, familia)));
      expect(svgs.size, familia).toBeGreaterThanOrEqual(3);
    }
  });

  it('filetes variam a orientação com o nome: pauta, coluna ou hachura', () => {
    const formas = new Set(
      [...NOMES, 'Helena Vasconcelos Prado', 'Rui Barros', 'Ana Souza'].map((n) => {
        const { d } = gerarPadrao(n, 'filetes');
        return d.includes('L') ? 'hachura' : d.includes('V') ? 'coluna' : 'pauta';
      }),
    );
    expect(formas.size).toBe(3);
  });

  it('as famílias diferem entre si para o mesmo nome', () => {
    expect(new Set(FAMILIAS_PADRAO.map((f) => padraoSvg('Marina Teles', f))).size).toBe(4);
  });

  it('ladrilho com dimensões positivas e traço fino', () => {
    for (const familia of FAMILIAS_PADRAO) {
      for (const nome of NOMES) {
        const p = gerarPadrao(nome, familia);
        expect(p.largura).toBeGreaterThan(0);
        expect(p.altura).toBeGreaterThan(0);
        expect(p.d).toMatch(/^M/);
        expect(p.espessura).toBeLessThanOrEqual(2);
      }
    }
  });
});

describe('padraoSvg', () => {
  it('é um ladrilho SVG autônomo, só com traço, sem recursos externos', () => {
    const svg = padraoSvg('Marina Teles', 'losangos');
    const p = gerarPadrao('Marina Teles', 'losangos');
    expect(svg).toMatch(
      new RegExp(`^<svg xmlns="http://www\.w3\.org/2000/svg" width="${p.largura}" height="${p.altura}"`),
    );
    expect(svg).toContain('fill="none"');
    expect(svg).not.toMatch(/href|url\(|<image|<script/);
  });

  it('é leve (< 4 KB) em todas as famílias', () => {
    for (const familia of FAMILIAS_PADRAO) {
      for (const nome of NOMES) {
        expect(new TextEncoder().encode(padraoUrl(nome, familia)).length, `${nome} ${familia}`).toBeLessThan(4096);
      }
    }
  });
});

describe('padraoUrl', () => {
  it('é um data URI de SVG pronto para CSS', () => {
    expect(padraoUrl('Marina Teles', 'ondas')).toMatch(/^data:image\/svg\+xml,%3Csvg/);
  });
});

it('opacidade baixa para não competir com o texto', () => {
  expect(OPACIDADE_PADRAO).toBeGreaterThan(0);
  expect(OPACIDADE_PADRAO).toBeLessThanOrEqual(0.08);
});
