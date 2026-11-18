import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { carregarCliente } from './cliente';
import { ErroCliente } from './schema';

function pastaComCliente(slug: string, conteudo: string): string {
  const raiz = mkdtempSync(join(tmpdir(), 'adv-'));
  mkdirSync(join(raiz, slug));
  writeFileSync(join(raiz, slug, 'cliente.json'), conteudo);
  return raiz;
}

describe('carregarCliente', () => {
  it('carrega e valida o cliente de exemplo', () => {
    const cliente = carregarCliente('exemplo');
    expect(cliente.slug).toBe('exemplo');
    expect(cliente.nome.length).toBeGreaterThan(0);
  });

  it('exige o slug do cliente', () => {
    expect(() => carregarCliente('')).toThrow(/defina CLIENTE=<slug>/);
  });

  it('recusa slug fora do padrão, que poderia sair da pasta clientes/', () => {
    expect(() => carregarCliente('../etc')).toThrow(/slug inválido/);
  });

  it('avisa quando o cliente não existe e lista os disponíveis', () => {
    expect(() => carregarCliente('nao-existe')).toThrow(/não encontrado.*exemplo/s);
  });

  it('acusa JSON malformado com o caminho do arquivo', () => {
    const raiz = pastaComCliente('quebrado', '{ "nome": ');
    expect(() => carregarCliente('quebrado', raiz)).toThrow(/JSON inválido em .*quebrado/);
  });

  it('propaga erro de validação com o caminho do arquivo', () => {
    const raiz = pastaComCliente('vazio', '{}');
    let erro: unknown;
    try {
      carregarCliente('vazio', raiz);
    } catch (e) {
      erro = e;
    }
    expect(erro).toBeInstanceOf(ErroCliente);
    expect((erro as Error).message).toMatch(/vazio.cliente\.json/);
    expect((erro as Error).message).toMatch(/nome: campo obrigatório/);
  });
});
