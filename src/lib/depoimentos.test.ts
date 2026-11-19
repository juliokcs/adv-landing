import { describe, expect, it } from 'vitest';
import { termosDeResultado } from './depoimentos';

describe('termosDeResultado', () => {
  it('aceita depoimento sobre a forma de atendimento', () => {
    expect(termosDeResultado('Explicou cada etapa com paciência e sempre respondeu no prazo combinado.')).toEqual([]);
  });

  it('encontra termos de resultado com ou sem acento', () => {
    expect(termosDeResultado('Foi uma vitória, recebi a indenização.')).toEqual(['vitória', 'indenização']);
    expect(termosDeResultado('Exito total, sentenca favoravel.')).toEqual(['êxito', 'sentença favorável']);
    expect(termosDeResultado('Vencemos e recuperei R$ 40 mil.')).toEqual(['vencer', 'recuperar', 'valor ou percentual']);
  });

  it('não confunde palavras que só começam igual', () => {
    expect(termosDeResultado('Atendimento vencível? Não: resultante de escuta, com ganhos de clareza.')).toEqual([]);
  });
});
