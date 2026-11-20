import { describe, expect, it } from 'vitest';
import {
  AA_TEXTO,
  AA_TEXTO_GRANDE,
  contraste,
  gerarPaleta,
  hexParaOklch,
  oklchParaHex,
  paletaCss,
  type Paleta,
  type TokensPaleta,
} from './paleta';

/** Tokens de exemplo cobrindo fundo claro, fundo escuro e casos-limite. */
const TEMAS: Record<string, TokensPaleta> = {
  claro: { fundo: '#faf7f2', texto: '#1c1b19', destaque: { l: 0.45, c: 0.08 }, primaria: { l: 0.28, c: 0.05 } },
  escuro: { fundo: '#121417', texto: '#ece8e1', destaque: { l: 0.78, c: 0.1 }, primaria: { l: 0.22, c: 0.04 } },
  // Texto do tema sem contraste: precisa ser corrigido.
  fraco: { fundo: '#ffffff', texto: '#9a9a9a', destaque: { l: 0.85, c: 0.15 }, primaria: { l: 0.7, c: 0.1 } },
  // Fundo de luminância média: o pior caso para escolher a direção.
  medio: { fundo: '#9a9a9a', texto: '#808080', destaque: { l: 0.55, c: 0.12 }, primaria: { l: 0.5, c: 0.1 } },
};

const NOMES = ['Marina Teles', 'Mário Tavares', 'Souza & Ribeiro Advogados', 'Érica Ávila', 'João da Silva'];
const CORES = [undefined, '#c9a227', '#ffff00', '#000000', '#ffffff', '#1f2a37', '#8b1e3f', '#00ffcc', '#777777'];

/** Pares texto/fundo que o tema vai usar; todos precisam passar no AA de texto normal. */
function pares(p: Paleta): [string, string, string][] {
  return [
    ['texto/fundo', p['--cor-texto'], p['--cor-fundo']],
    ['texto/superficie', p['--cor-texto'], p['--cor-superficie']],
    ['texto-suave/fundo', p['--cor-texto-suave'], p['--cor-fundo']],
    ['texto-suave/superficie', p['--cor-texto-suave'], p['--cor-superficie']],
    ['destaque/fundo', p['--cor-destaque'], p['--cor-fundo']],
    ['destaque/superficie', p['--cor-destaque'], p['--cor-superficie']],
    ['sobre-destaque/destaque', p['--cor-sobre-destaque'], p['--cor-destaque']],
    ['sobre-primaria/primaria', p['--cor-sobre-primaria'], p['--cor-primaria']],
  ];
}

describe('conversão OKLCH', () => {
  it('ida e volta preserva a cor', () => {
    for (const hex of ['#000000', '#ffffff', '#c9a227', '#1f2a37', '#8b1e3f', '#00ffcc']) {
      expect(oklchParaHex(hexParaOklch(hex))).toBe(hex);
    }
  });

  it('valores de referência', () => {
    const branco = hexParaOklch('#ffffff');
    expect(branco.l).toBeCloseTo(1, 3);
    expect(branco.c).toBeCloseTo(0, 3);
    const vermelho = hexParaOklch('#ff0000');
    expect(vermelho.l).toBeCloseTo(0.628, 3);
    expect(vermelho.c).toBeCloseTo(0.258, 3);
    expect(vermelho.h).toBeCloseTo(29.23, 1);
  });

  it('cor fora do gamut sRGB perde croma, não matiz', () => {
    const hex = oklchParaHex({ l: 0.6, c: 0.4, h: 250 });
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(hexParaOklch(hex).h).toBeCloseTo(250, 0);
  });
});

describe('contraste', () => {
  it('segue a fórmula do WCAG 2', () => {
    expect(contraste('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contraste('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(contraste('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });

  it('limites do AA', () => {
    expect(AA_TEXTO).toBe(4.5);
    expect(AA_TEXTO_GRANDE).toBe(3);
  });
});

describe('gerarPaleta', () => {
  it('todos os pares de texto passam no AA (≥ 4,5:1, logo também ≥ 3:1 para texto grande)', () => {
    for (const [nomeTema, tokens] of Object.entries(TEMAS)) {
      for (const nome of NOMES) {
        for (const destaque of CORES) {
          for (const primaria of CORES) {
            const p = gerarPaleta({ nome, destaque, primaria }, tokens);
            for (const [par, frente, fundo] of pares(p)) {
              const r = contraste(frente, fundo);
              expect(r, `${nomeTema} ${nome} ${destaque} ${primaria} ${par}`).toBeGreaterThanOrEqual(AA_TEXTO);
            }
          }
        }
      }
    }
  });

  it('cor do cliente que já passa no AA fica intacta', () => {
    const p = gerarPaleta({ nome: 'Marina Teles', destaque: '#8b1e3f', primaria: '#1f2a37' }, TEMAS.claro!);
    expect(p['--cor-destaque']).toBe('#8b1e3f');
    expect(p['--cor-primaria']).toBe('#1f2a37');
  });

  it('cor sem contraste é corrigida só na luminosidade, mantendo o matiz', () => {
    const p = gerarPaleta({ nome: 'Marina Teles', destaque: '#c9a227' }, TEMAS.claro!);
    expect(p['--cor-destaque']).not.toBe('#c9a227');
    expect(hexParaOklch(p['--cor-destaque']).h).toBeCloseTo(hexParaOklch('#c9a227').h, -1);
    // Correção mínima: fica perto do limite, não vira preto.
    expect(contraste(p['--cor-destaque'], p['--cor-fundo'])).toBeLessThan(AA_TEXTO + 0.5);
  });

  it('sem cor informada, o matiz vem do nome e é estável', () => {
    const a = gerarPaleta({ nome: 'Marina Teles' }, TEMAS.claro!);
    expect(gerarPaleta({ nome: 'Marina  Teles' }, TEMAS.claro!)).toEqual(a);
    const matizes = new Set(NOMES.map((nome) => Math.round(hexParaOklch(gerarPaleta({ nome }, TEMAS.claro!)['--cor-destaque']).h)));
    expect(matizes.size).toBeGreaterThanOrEqual(4);
  });

  it('primária sem cor informada segue o matiz do destaque', () => {
    const p = gerarPaleta({ nome: 'Marina Teles', destaque: '#8b1e3f' }, TEMAS.claro!);
    expect(hexParaOklch(p['--cor-primaria']).h).toBeCloseTo(hexParaOklch('#8b1e3f').h, -1);
  });

  it('fundo sem nenhum tom de texto possível reprova o tema com mensagem clara', () => {
    const tokens = { ...TEMAS.medio!, fundo: '#777777' };
    expect(() => gerarPaleta({ nome: 'Marina Teles' }, tokens)).toThrow(/não há tom de #[0-9a-f]{6} com contraste 4.5:1/);
  });

  it('com faixa de matiz, o destaque derivado do nome fica dentro dela', () => {
    const tokens = { ...TEMAS.claro!, destaque: { l: 0.62, c: 0.09, matiz: [70, 95] as [number, number] } };
    const matizes = ['Marina Teles', 'João Pedro Lima', 'Ana Souza', 'Carlos Eduardo Ramos'].map(
      (nome) => hexParaOklch(gerarPaleta({ nome }, tokens)['--cor-destaque']).h,
    );
    for (const h of matizes) expect(h).toBeGreaterThanOrEqual(68), expect(h).toBeLessThanOrEqual(97);
    expect(new Set(matizes.map(Math.round)).size).toBeGreaterThan(1);
  });

  it('com tintas, o destaque fica a até 6° de uma delas e nomes diferentes caem em tintas diferentes', () => {
    const tintas = [22, 82, 158, 255];
    const tokens = { ...TEMAS.claro!, destaque: { l: 0.6, c: 0.1, tintas } };
    const nomes = ['Marina Teles', 'João Pedro Lima', 'Ana Souza', 'Carlos Eduardo Ramos', 'Helena Prado', 'Rui Barros'];
    const escolhidas = nomes.map((nome) => {
      const h = hexParaOklch(gerarPaleta({ nome }, tokens)['--cor-destaque']).h;
      const tinta = tintas.find((t) => Math.abs(((h - t + 540) % 360) - 180) <= 7);
      expect(tinta, `matiz ${h} de ${nome}`).toBeDefined();
      return tinta;
    });
    expect(new Set(escolhidas).size).toBeGreaterThan(1);
  });

  it('fundo do tema é preservado; texto fraco do tema é corrigido', () => {
    const p = gerarPaleta({ nome: 'Marina Teles' }, TEMAS.fraco!);
    expect(p['--cor-fundo']).toBe('#ffffff');
    expect(p['--cor-texto']).not.toBe('#9a9a9a');
  });
});

describe('paletaCss', () => {
  it('gera declarações de variáveis CSS', () => {
    const p = gerarPaleta({ nome: 'Marina Teles' }, TEMAS.claro!);
    const css = paletaCss(p);
    expect(css).toMatch(/^--cor-fundo: #[0-9a-f]{6};/);
    expect(css.split(';').filter(Boolean)).toHaveLength(Object.keys(p).length);
  });
});
