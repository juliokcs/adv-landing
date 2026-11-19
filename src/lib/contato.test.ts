import { describe, expect, it } from 'vitest';
import { formatarWhatsapp, hrefTelefone, hrefWhatsapp } from './contato';

describe('formatarWhatsapp', () => {
  it('formata celular com nove dígitos', () => {
    expect(formatarWhatsapp('5531999990000')).toBe('(31) 99999-0000');
  });

  it('formata número de oito dígitos', () => {
    expect(formatarWhatsapp('553133330000')).toBe('(31) 3333-0000');
  });
});

describe('hrefTelefone', () => {
  it('mantém só dígitos e o + inicial', () => {
    expect(hrefTelefone('+55 (31) 3333-0000')).toBe('tel:+553133330000');
    expect(hrefTelefone('(31) 3333-0000')).toBe('tel:3133330000');
  });
});

describe('hrefWhatsapp', () => {
  it('leva a mensagem inicial codificada na URL', () => {
    expect(hrefWhatsapp('5531999990000', 'Olá, vim pelo site & quero conversar.')).toBe(
      'https://wa.me/5531999990000?text=Ol%C3%A1%2C%20vim%20pelo%20site%20%26%20quero%20conversar.',
    );
  });
});
