import { describe, expect, it } from 'vitest';
import { slugify } from './slug';

describe('slugify', () => {
  it('remove acentos, caixa e pontuação', () => {
    expect(slugify('Ana Lúcia Prado')).toBe('ana-lucia-prado');
    expect(slugify('  Souza & Ribeiro Advogados  ')).toBe('souza-ribeiro-advogados');
  });
});
