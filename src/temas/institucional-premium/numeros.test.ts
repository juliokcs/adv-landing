import { describe, expect, it } from 'vitest';
import { numerosTrajetoria, socios } from './numeros';

const area = { titulo: 'Direito Empresarial', resumo: 'Sociedades.' };
const pessoa = (cargo: string) => ({ nome: 'Ana Lima', cargo });

describe('numerosTrajetoria', () => {
  it('conta anos desde o primeiro marco, áreas, sócios e equipe', () => {
    const numeros = numerosTrajetoria(
      {
        trajetoria: [{ ano: 2018, texto: 'b' }, { ano: 2011, texto: 'a' }],
        areas: [area, area, area],
        equipe: [pessoa('Sócia fundadora'), pessoa('Sócio'), pessoa('Advogada associada')],
      },
      2026,
    );
    expect(numeros).toEqual([
      { valor: 15, rotulo: 'anos de trajetória' },
      { valor: 3, rotulo: 'áreas de atuação' },
      { valor: 2, rotulo: 'sócios' },
      { valor: 3, rotulo: 'pessoas na equipe' },
    ]);
  });

  it('omite o que não tem dado e usa singular', () => {
    expect(numerosTrajetoria({ trajetoria: [], areas: [area], equipe: [] }, 2026)).toEqual([
      { valor: 1, rotulo: 'área de atuação' },
    ]);
  });

  it('não mostra equipe quando todos são sócios', () => {
    const numeros = numerosTrajetoria({ trajetoria: [], areas: [area], equipe: [pessoa('Socio')] }, 2026);
    expect(numeros.map((n) => n.rotulo)).toEqual(['área de atuação', 'sócio']);
  });
});

describe('socios', () => {
  it('reconhece variações de cargo', () => {
    const equipe = ['Sócio-administrador', 'sócia', 'Associado', 'Estagiária'].map(pessoa);
    expect(socios({ equipe }).map((p) => p.cargo)).toEqual(['Sócio-administrador', 'sócia']);
  });
});
