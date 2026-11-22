import { describe, expect, it } from 'vitest';
import { alvosDoDeploy, type ClientePublicavel } from './deploy';

const clientes: ClientePublicavel[] = [
  { slug: 'helena-prado', projeto: 'adv-helena-prado' },
  { slug: 'livia-saraiva', projeto: 'adv-livia-saraiva' },
  { slug: 'exemplo' },
];

describe('alvosDoDeploy', () => {
  it('publica só o cliente cujos arquivos mudaram', () => {
    expect(alvosDoDeploy(['clientes/helena-prado/cliente.json'], clientes)).toEqual([
      { slug: 'helena-prado', projeto: 'adv-helena-prado' },
    ]);
  });

  it('publica todos os clientes com projeto quando o código compartilhado muda', () => {
    for (const arquivo of ['src/secoes/Hero.astro', 'public/robots.txt', 'package-lock.json', 'astro.config.mjs', 'scripts/build-cliente.mjs']) {
      expect(alvosDoDeploy([arquivo], clientes).map((c) => c.slug), arquivo).toEqual(['helena-prado', 'livia-saraiva']);
    }
  });

  it('ignora arquivos que não entram no site', () => {
    expect(alvosDoDeploy(['docs/deploy.md', 'tests/a11y.spec.ts', 'src/lib/deploy.test.ts', 'README.md'], clientes)).toEqual([]);
  });

  it('ignora cliente sem projeto do Cloudflare e cliente removido', () => {
    expect(alvosDoDeploy(['clientes/exemplo/cliente.json', 'clientes/antigo/cliente.json'], clientes)).toEqual([]);
  });

  it('aceita caminhos com barra invertida e não repete cliente', () => {
    expect(alvosDoDeploy(['clientes\\helena-prado\\fotos\\retrato.jpg', 'clientes/helena-prado/cliente.json'], clientes)).toHaveLength(1);
  });
});
