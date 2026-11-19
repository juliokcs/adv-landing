import { describe, expect, it } from 'vitest';
import { tempoDeTrajetoria } from './trajetoria';

describe('tempoDeTrajetoria', () => {
  it('conta a partir do marco mais antigo, em qualquer ordem', () => {
    expect(tempoDeTrajetoria([{ ano: 2018, texto: 'b' }, { ano: 2011, texto: 'a' }], 2026)).toEqual({
      anos: 15,
      desde: 2011,
    });
  });

  it('não devolve nada sem marco ou com marco no ano corrente', () => {
    expect(tempoDeTrajetoria([], 2026)).toBeUndefined();
    expect(tempoDeTrajetoria([{ ano: 2026, texto: 'a' }], 2026)).toBeUndefined();
  });
});
