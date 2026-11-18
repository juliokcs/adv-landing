import { describe, expect, it } from 'vitest';
import { carregarCliente } from './cliente';
import { LIMITE_DESCRICAO, metadados } from './metadados';

const base = carregarCliente('exemplo');

describe('metadados', () => {
  it('monta o título com nome, área genérica e cidade/UF do escritório', () => {
    expect(metadados(base).titulo).toBe('Marina Albuquerque Teles · Advocacia em Belo Horizonte/MG');
  });

  it('usa o manifesto como descrição quando existe', () => {
    expect(metadados(base).descricao).toBe(base.manifesto);
  });

  it('cai na bio sem manifesto e corta no limite, na fronteira de palavra', () => {
    const { descricao } = metadados({ ...base, manifesto: undefined });
    expect(descricao.length).toBeLessThanOrEqual(LIMITE_DESCRICAO);
    expect(descricao.endsWith('…')).toBe(true);
    expect(base.bio.startsWith(descricao.slice(0, -1))).toBe(true);
    expect(descricao.at(-2)).not.toBe(' ');
    expect(base.bio.charAt(descricao.length - 1)).toBe(' ');
  });

  it('não corta texto curto', () => {
    expect(metadados({ ...base, manifesto: 'Texto curto.' }).descricao).toBe('Texto curto.');
  });

  it('junta espaços e quebras de linha', () => {
    expect(metadados({ ...base, manifesto: 'Linha um.\n  Linha dois.' }).descricao).toBe('Linha um. Linha dois.');
  });
});
