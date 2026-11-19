import { describe, expect, it } from 'vitest';
import { ICONES, iconeDaArea } from './icones';

describe('iconeDaArea', () => {
  it('reconhece a área pelo título, sem depender de acento ou caixa', () => {
    expect(iconeDaArea('Direito Empresarial')).toBe('predio');
    expect(iconeDaArea('Contratos')).toBe('documento');
    expect(iconeDaArea('DIREITO PREVIDENCIÁRIO')).toBe('guarda-chuva');
    expect(iconeDaArea('Família e Sucessões')).toBe('casa');
  });

  it('dá preferência ao tema mais específico', () => {
    expect(iconeDaArea('Direito do Consumidor para empresas')).toBe('sacola');
    expect(iconeDaArea('Contratos imobiliários')).toBe('chave');
    expect(iconeDaArea('Inventário e Testamento')).toBe('documento');
  });

  it('usa a balança quando nenhuma palavra é reconhecida', () => {
    expect(iconeDaArea('Mediação')).toBe('balanca');
  });

  it('desenha todo ícone só com comandos de path', () => {
    for (const caminhos of Object.values(ICONES)) {
      for (const d of caminhos) expect(d).toMatch(/^M[\d\s.,MLHVCSQTAZmlhvcsqtaz-]+$/);
    }
  });
});
