import { describe, expect, it } from 'vitest';
import { carregarBiblioteca, encontrarArea } from './biblioteca';
import { verificarCliente } from './lint-oab';

const biblioteca = carregarBiblioteca();

describe('biblioteca de áreas', () => {
  it('tem as cinco áreas, todas válidas', () => {
    expect(biblioteca.map((a) => a.id)).toEqual(['criminal', 'empresarial', 'familia', 'previdenciario', 'trabalhista']);
  });

  it.each(biblioteca.map((a) => [a.id, a] as const))('%s passa no lint OAB sem erros nem avisos', (_id, area) => {
    const { chaves: _chaves, ...textos } = area;
    expect(verificarCliente(textos)).toEqual([]);
  });

  it.each([
    ['Trabalhista', 'trabalhista'],
    ['Direito do Trabalho', 'trabalhista'],
    ['Família', 'familia'],
    ['Inventários e heranças', 'familia'],
    ['Direito Penal', 'criminal'],
    ['Criminal', 'criminal'],
    ['Direito Societário', 'empresarial'],
    ['Previdenciário', 'previdenciario'],
    ['Aposentadoria e INSS', 'previdenciario'],
  ])('reconhece "%s"', (titulo, id) => {
    expect(encontrarArea(titulo, biblioteca)?.id).toBe(id);
  });

  it('não força correspondência para área fora da biblioteca', () => {
    expect(encontrarArea('Direito Tributário', biblioteca)).toBeUndefined();
  });
});
