import { describe, expect, it } from 'vitest';
import { COMPOSICOES_HERO, composicaoDoHero } from './composicao';

describe('composicaoDoHero', () => {
  it('é estável e ignora acentos', () => {
    expect(composicaoDoHero('Érica Ávila')).toBe(composicaoDoHero('Erica Avila'));
  });

  it('nomes diferentes chegam às três composições', () => {
    const nomes = ['Helena Vasconcelos Prado', 'Marina Albuquerque Teles', 'Ana Souza', 'Rui Barros', 'Carlos Eduardo Ramos', 'João Pedro Lima', 'Míriam Torres', 'Marcos Toledo'];
    expect(new Set(nomes.map(composicaoDoHero))).toEqual(new Set(COMPOSICOES_HERO));
  });
});
