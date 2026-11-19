import { describe, expect, it } from 'vitest';
import { gruposEquipe, socios } from './equipe';

const pessoa = (cargo: string) => ({ nome: 'Ana Lima', cargo });

describe('socios', () => {
  it('reconhece variações de cargo', () => {
    const equipe = ['Sócio-administrador', 'sócia', 'Associado', 'Estagiária'].map(pessoa);
    expect(socios({ equipe }).map((p) => p.cargo)).toEqual(['Sócio-administrador', 'sócia']);
  });
});

describe('gruposEquipe', () => {
  it('separa sócios dos demais, mantendo a ordem de cada grupo', () => {
    const equipe = ['Associada', 'Sócio fundador', 'Estagiário', 'Sócia'].map(pessoa);
    const { socios, demais } = gruposEquipe(equipe);
    expect(socios.map((p) => p.cargo)).toEqual(['Sócio fundador', 'Sócia']);
    expect(demais.map((p) => p.cargo)).toEqual(['Associada', 'Estagiário']);
  });
});
