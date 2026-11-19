import { describe, expect, it } from 'vitest';
import { precisaConsentimento, terceiros } from './privacidade';

const CHAVE = '00000000-0000-4000-8000-000000000000';

describe('terceiros', () => {
  it('lista só hospedagem e WhatsApp quando não há mapa nem formulário', () => {
    expect(terceiros({ secoes: ['hero', 'contato'], web3forms: undefined }).map((t) => t.nome)).toEqual(['Cloudflare', 'WhatsApp (Meta)']);
  });

  it('inclui Web3Forms só com contato ligado e chave', () => {
    expect(terceiros({ secoes: ['hero'], web3forms: CHAVE }).map((t) => t.nome)).not.toContain('Web3Forms');
    expect(terceiros({ secoes: ['contato'], web3forms: CHAVE }).map((t) => t.nome)).toContain('Web3Forms');
  });

  it('inclui o Google Maps, sob consentimento, quando há localização', () => {
    const mapa = terceiros({ secoes: ['localizacao'], web3forms: undefined }).find((t) => t.nome === 'Google Maps');
    expect(mapa?.consentimento).toBe(true);
  });
});

describe('precisaConsentimento', () => {
  it('só quando algum serviço depende de consentimento', () => {
    expect(precisaConsentimento({ secoes: ['hero', 'contato'], web3forms: CHAVE })).toBe(false);
    expect(precisaConsentimento({ secoes: ['hero', 'localizacao'], web3forms: undefined })).toBe(true);
  });
});
