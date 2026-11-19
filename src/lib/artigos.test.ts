import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dataIso, formatarData, ordenarArtigos, schemaArtigo, temArtigos } from './artigos';

const artigo = (titulo: string, data: string) => ({ data: { titulo, data: new Date(data) } });

describe('artigos', () => {
  it('detecta se há algum .md na pasta do cliente', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'adv-artigos-'));
    expect(temArtigos('sem-pasta', raiz)).toBe(false);
    mkdirSync(join(raiz, 'vazio', 'artigos'), { recursive: true });
    writeFileSync(join(raiz, 'vazio', 'artigos', 'rascunho.txt'), '');
    expect(temArtigos('vazio', raiz)).toBe(false);
    mkdirSync(join(raiz, 'com', 'artigos'), { recursive: true });
    writeFileSync(join(raiz, 'com', 'artigos', 'um.md'), '');
    expect(temArtigos('com', raiz)).toBe(true);
  });

  it('ordena do mais recente ao mais antigo e desempata pelo título', () => {
    const lista = [artigo('B', '2026-01-10'), artigo('C', '2026-05-01'), artigo('A', '2026-01-10')];
    expect(ordenarArtigos(lista).map((a) => a.data.titulo)).toEqual(['C', 'A', 'B']);
  });

  it('formata a data em pt-BR sem voltar um dia por causa do fuso', () => {
    const data = new Date('2026-09-15');
    expect(formatarData(data)).toBe('15 de setembro de 2026');
    expect(dataIso(data)).toBe('2026-09-15');
  });

  it('gera JSON-LD Article com datas, autor e URL, sem permitir fechar a tag script', () => {
    const json = schemaArtigo({
      titulo: 'Título </script>',
      resumo: 'Resumo',
      data: new Date('2026-09-15'),
      autor: 'Marina',
      editor: 'Marina',
      url: 'https://exemplo.example/artigos/a/',
    });
    expect(json).not.toContain('</script>');
    const dados = JSON.parse(json);
    expect(dados).toMatchObject({
      '@type': 'Article',
      headline: 'Título </script>',
      datePublished: '2026-09-15',
      dateModified: '2026-09-15',
      author: { '@type': 'Person', name: 'Marina' },
      mainEntityOfPage: 'https://exemplo.example/artigos/a/',
    });
  });
});
