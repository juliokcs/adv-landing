import { describe, expect, it } from 'vitest';
import { atrasoEscalonado, formatarContador, lerAlvoContador } from './calculos';

describe('atrasoEscalonado', () => {
  it('cresce um passo por item do mesmo lote', () => {
    expect(atrasoEscalonado(0)).toBe(0);
    expect(atrasoEscalonado(1)).toBe(80);
    expect(atrasoEscalonado(3)).toBe(240);
  });

  it('para no teto para listas longas não demorarem a aparecer', () => {
    expect(atrasoEscalonado(5)).toBe(400);
    expect(atrasoEscalonado(40)).toBe(400);
  });

  it('aceita passo e teto próprios', () => {
    expect(atrasoEscalonado(2, 120, 1)).toBe(120);
  });
});

describe('lerAlvoContador', () => {
  it('lê inteiros e decimais em formato de atributo', () => {
    expect(lerAlvoContador('1200')).toEqual({ valor: 1200, casas: 0 });
    expect(lerAlvoContador('4.5')).toEqual({ valor: 4.5, casas: 1 });
  });

  it('rejeita o que não é número finito', () => {
    expect(lerAlvoContador('')).toBeNull();
    expect(lerAlvoContador('15 anos')).toBeNull();
    expect(lerAlvoContador(undefined)).toBeNull();
  });
});

describe('formatarContador', () => {
  it('formata em pt-BR com as casas do alvo', () => {
    expect(formatarContador(1200, 0)).toBe('1.200');
    expect(formatarContador(4.5, 1)).toBe('4,5');
    expect(formatarContador(3.27, 1)).toBe('3,3');
  });

  it('arredonda valores intermediários do inteiro', () => {
    expect(formatarContador(14.6, 0)).toBe('15');
  });
});
