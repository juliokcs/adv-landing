import { describe, expect, it } from 'vitest';
import { linksNavegacao } from './navegacao';

describe('linksNavegacao', () => {
  it('segue a ordem das seções e deixa hero e manifesto de fora', () => {
    expect(linksNavegacao(['hero', 'manifesto', 'faq', 'sobre', 'contato'])).toEqual([
      { href: '#faq', rotulo: 'Dúvidas' },
      { href: '#sobre', rotulo: 'Sobre' },
      { href: '#contato', rotulo: 'Contato' },
    ]);
  });

  it('fica vazia quando só há hero', () => {
    expect(linksNavegacao(['hero'])).toEqual([]);
  });
});
