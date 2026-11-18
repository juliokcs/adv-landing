import { describe, expect, it } from 'vitest';
import { ESTILOS_MONOGRAMA, gerarMonograma, iniciais, monogramaSvg } from './monograma';

describe('iniciais', () => {
  it('usa o primeiro e o último nome, sem acentos', () => {
    expect(iniciais('Marina Albuquerque Teles')).toEqual(['M', 'T']);
    expect(iniciais('Érica Ávila')).toEqual(['E', 'A']);
  });

  it('ignora partículas e palavras genéricas de escritório', () => {
    expect(iniciais('João da Silva')).toEqual(['J', 'S']);
    expect(iniciais('Souza & Ribeiro Advogados Associados')).toEqual(['S', 'R']);
  });

  it('nome único gera uma inicial', () => {
    expect(iniciais('Marina')).toEqual(['M']);
  });

  it('falha sem nenhuma letra', () => {
    expect(() => iniciais('  & 123 ')).toThrow(/inicia/);
  });
});

describe('gerarMonograma', () => {
  it('é determinístico', () => {
    for (const estilo of ESTILOS_MONOGRAMA) {
      expect(monogramaSvg('Marina Albuquerque Teles', estilo)).toBe(monogramaSvg('Marina Albuquerque Teles', estilo));
    }
  });

  it('nomes diferentes com as mesmas iniciais geram variações', () => {
    const nomes = ['Marina Teles', 'Mário Tavares', 'Míriam Torres', 'Marcos Toledo', 'Maria Teixeira'];
    for (const estilo of ESTILOS_MONOGRAMA) {
      const svgs = new Set(nomes.map((n) => monogramaSvg(n, estilo)));
      expect(svgs.size, estilo).toBeGreaterThanOrEqual(3);
    }
  });

  it('os três estilos de composição diferem entre si', () => {
    const svgs = new Set(ESTILOS_MONOGRAMA.map((e) => monogramaSvg('Marina Teles', e)));
    expect(ESTILOS_MONOGRAMA).toEqual(['entrelacado', 'empilhado', 'emoldurado']);
    expect(svgs.size).toBe(3);
  });

  it('desenha só com traço, um path por letra (e moldura quando houver)', () => {
    const m = gerarMonograma('Marina Teles', 'emoldurado');
    expect(m.viewBox).toBe('0 0 100 100');
    expect(m.tracos.length).toBeGreaterThanOrEqual(3);
    for (const t of m.tracos) {
      expect(t.d).toMatch(/^M/);
      expect(t.espessura).toBeGreaterThan(0);
    }
  });

  it('no entrelaçado, letra estreita (I) não é engolida pela outra', () => {
    const [i, l] = gerarMonograma('Ivo Lima', 'entrelacado').tracos;
    expect(l!.posicao[0]).toBeGreaterThan(i!.posicao[0] + i!.tamanho[0] * i!.posicao[2]);
  });

  it('cabe no viewBox quadrado', () => {
    for (const estilo of ESTILOS_MONOGRAMA) {
      for (const nome of ['Wagner Mendes', 'Ivo Lima', 'Marina']) {
        for (const t of gerarMonograma(nome, estilo).tracos) {
          const [x, y, s] = t.posicao;
          const [w, h] = t.tamanho;
          expect(x, `${nome} ${estilo}`).toBeGreaterThanOrEqual(0);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(x + w * s, `${nome} ${estilo}`).toBeLessThanOrEqual(100);
          expect(y + h * s).toBeLessThanOrEqual(100);
        }
      }
    }
  });
});

describe('monogramaSvg', () => {
  it('é um SVG autônomo, com traço e sem preenchimento (serve de favicon)', () => {
    const svg = monogramaSvg('Marina Teles', 'emoldurado', { cor: '#ffffff', fundo: '#1f3a5f' });
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 100 100"/);
    expect(svg).toContain('fill="none"');
    expect(svg).toContain('stroke="#ffffff"');
    expect(svg).toContain('<rect width="100" height="100" rx="18" fill="#1f3a5f"/>');
    expect(svg).toContain('pathLength="1"');
  });

  it('usa currentColor por padrão e não tem fundo', () => {
    const svg = monogramaSvg('Marina Teles', 'entrelacado');
    expect(svg).toContain('stroke="currentColor"');
    expect(svg).not.toContain('<rect');
  });
});
