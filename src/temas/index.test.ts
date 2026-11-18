import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { arquivoTema, resolverSecoes } from './index';

const src = (...partes: string[]) => join(import.meta.dirname, '..', ...partes);
const existentes = (...arquivos: string[]) => (a: string) => arquivos.includes(a);

describe('resolverSecoes', () => {
  it('segue a ordem do cliente e prefere a variante do tema', () => {
    const heroTema = src('temas', 't', 'secoes', 'hero.astro');
    const faq = src('secoes', 'faq.astro');
    const existe = existentes(heroTema, src('secoes', 'hero.astro'), faq);
    expect(resolverSecoes('t', ['faq', 'hero'], existe)).toEqual({
      resolvidas: [
        ['faq', faq],
        ['hero', heroTema],
      ],
      faltando: [],
    });
  });

  it('não procura seção desligada', () => {
    const procurados: string[] = [];
    resolverSecoes('t', ['hero'], (a) => (procurados.push(a), false));
    expect(procurados.every((a) => a.endsWith('hero.astro'))).toBe(true);
  });

  it('aponta seção sem componente', () => {
    const existe = existentes(src('secoes', 'hero.astro'));
    expect(resolverSecoes('t', ['hero', 'equipe'], existe).faltando).toEqual(['equipe']);
  });
});

describe('arquivoTema', () => {
  it('encontra os temas existentes', () => {
    expect(arquivoTema('classico-editorial')).toBe(src('temas', 'classico-editorial', 'index.ts'));
  });

  it('explica quando o tema não existe', () => {
    expect(() => arquivoTema('inexistente')).toThrow('src/temas/inexistente/');
  });
});
