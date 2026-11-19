import { describe, expect, it } from 'vitest';
import { linhasEndereco, urlsMapa } from './localizacao';

const endereco = {
  logradouro: 'Avenida Afonso Pena',
  numero: '1500',
  complemento: 'sala 804',
  bairro: 'Centro',
  cidade: 'Belo Horizonte',
  uf: 'MG' as const,
  cep: '30130005',
};

describe('linhasEndereco', () => {
  it('monta rua com complemento, bairro com cidade e CEP formatado', () => {
    expect(linhasEndereco(endereco)).toEqual([
      'Avenida Afonso Pena, 1500, sala 804',
      'Centro, Belo Horizonte/MG',
      'CEP 30130-005',
    ]);
  });

  it('omite o complemento ausente', () => {
    expect(linhasEndereco({ ...endereco, complemento: undefined })[0]).toBe('Avenida Afonso Pena, 1500');
  });
});

describe('urlsMapa', () => {
  it('codifica o endereço sem o complemento nas três URLs', () => {
    const urls = urlsMapa(endereco);
    for (const url of Object.values(urls)) {
      expect(url).toMatch(/^https:\/\/(www|maps)\.google\.com\/maps/);
      expect(url).toContain('Avenida%20Afonso%20Pena%2C%201500');
      expect(url).not.toContain('sala');
    }
    expect(urls.embutido).toContain('output=embed');
  });
});
