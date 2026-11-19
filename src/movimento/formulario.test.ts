import { describe, expect, it } from 'vitest';
import { PADRAO_CONTATO, mensagemErro } from './formulario';

// Como o navegador aplica o atributo `pattern`.
const contato = new RegExp(`^(?:${PADRAO_CONTATO})$`, 'v');

describe('PADRAO_CONTATO', () => {
  it.each(['ana@escritorio.adv.br', '(31) 99999-0000', '+55 31 99999-0000', '31999990000'])('aceita %s', (valor) => {
    expect(contato.test(valor)).toBe(true);
  });

  it.each(['ana@', 'ana', '9999-0000', 'ana @x.com'])('recusa %s', (valor) => {
    expect(contato.test(valor)).toBe(false);
  });
});

describe('mensagemErro', () => {
  const valido = { valid: true, valueMissing: false, patternMismatch: false, tooLong: false };

  it('não acusa campo válido', () => {
    expect(mensagemErro('nome', valido)).toBeUndefined();
  });

  it('pede o campo que faltou com mensagem própria', () => {
    expect(mensagemErro('nome', { ...valido, valid: false, valueMissing: true })).toBe('Informe seu nome.');
    expect(mensagemErro('consentimento', { ...valido, valid: false, valueMissing: true })).toMatch(/concordar/);
  });

  it('explica o formato do contato', () => {
    expect(mensagemErro('contato', { ...valido, valid: false, patternMismatch: true })).toMatch(/telefone com DDD/);
  });
});
