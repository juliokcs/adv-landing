import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import { carregarBiblioteca } from './biblioteca';
import { criarPlanilha, itensChecklist, lerPlanilha } from './planilha';
import { ErroCliente, validarCliente } from './schema';

const biblioteca = carregarBiblioteca();
const raiz = mkdtempSync(join(tmpdir(), 'planilha-'));
const exemplo = validarCliente(JSON.parse(readFileSync('clientes/exemplo/cliente.json', 'utf8')));

const ler = (obj: unknown, caminho: string) =>
  caminho.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown> | undefined)?.[p], obj);

/** Preenche a planilha como o cliente faria: valor na coluna D de Dados, itens a partir da linha 4 das tabelas. */
function preencher(livro: ExcelJS.Workbook, cliente: Record<string, unknown>, slug: string) {
  livro.getWorksheet('Dados')!.eachRow((linha, n) => {
    const chave = linha.getCell(2).text;
    if (n === 1) return;
    const valor = chave === 'slug' ? slug : ler(cliente, chave);
    if (valor !== undefined) linha.getCell(4).value = String(valor);
  });
  for (const planilha of livro.worksheets) {
    const campo = { Áreas: 'areas', Formação: 'formacao', Trajetória: 'trajetoria', Etapas: 'etapas', Diferenciais: 'diferenciais', Equipe: 'equipe', FAQ: 'faq', Seções: 'secoes' }[planilha.name];
    if (!campo) continue;
    const chaves: string[] = [];
    planilha.getRow(2).eachCell((c, i) => (chaves[i] = c.text));
    (cliente[campo] as unknown[]).forEach((item, k) => {
      chaves.forEach((chave, i) => {
        const valor = campo === 'secoes' ? item : ler(item, chave);
        if (valor === undefined) return;
        planilha.getCell(4 + k, i).value = Array.isArray(valor) ? valor.join('; ') : typeof valor === 'number' ? valor : String(valor);
      });
    });
  }
  const checklist = livro.getWorksheet('Checklist OAB')!;
  checklist.eachRow((linha, n) => n > 1 && (linha.getCell(2).value = 'Sim'));
}

/** Grava e relê, para passar pelo formato .xlsx de verdade. */
async function idaEVolta(livro: ExcelJS.Workbook) {
  const lido = new ExcelJS.Workbook();
  await lido.xlsx.load(await livro.xlsx.writeBuffer());
  return lido;
}

describe('planilha de briefing', () => {
  it('tem as abas pedidas e o checklist do docs/checklist-oab.md', () => {
    const livro = criarPlanilha({ biblioteca });
    expect(livro.worksheets.map((w) => w.name)).toEqual(
      expect.arrayContaining(['Instruções', 'Dados', 'Áreas', 'Equipe', 'FAQ', 'Checklist OAB']),
    );
    const itens = itensChecklist();
    expect(itens.length).toBeGreaterThan(15);
    expect(itens[0]).toMatch(/^Nome e OAB visíveis\./);
    expect(livro.getWorksheet('Checklist OAB')!.rowCount).toBe(itens.length + 1);
  });

  it('a planilha preenchida com o cliente de exemplo volta igual', async () => {
    const livro = criarPlanilha({ biblioteca });
    preencher(livro, exemplo as unknown as Record<string, unknown>, 'marina-teles');
    const { slug, cliente, avisos } = lerPlanilha(await idaEVolta(livro), { raiz, biblioteca });
    expect(slug).toBe('marina-teles');
    expect(cliente).toEqual(exemplo);
    expect(avisos).toEqual([]);
  });

  it('usa os textos-base da biblioteca para o que ficou vazio', async () => {
    const livro = criarPlanilha({ biblioteca });
    const minimo = { ...exemplo, areas: [{ titulo: 'Direito do Trabalho' }], etapas: [], faq: [], secoes: [], formacao: [], trajetoria: [], diferenciais: [], manifesto: undefined };
    preencher(livro, minimo as unknown as Record<string, unknown>, 'ana-lima');
    const { cliente, avisos } = lerPlanilha(await idaEVolta(livro), { raiz, biblioteca });
    const trabalhista = biblioteca.find((a) => a.id === 'trabalhista')!;
    expect(cliente.areas[0]).toEqual({ titulo: 'Direito do Trabalho', resumo: trabalhista.resumo, descricao: trabalhista.descricao });
    expect(cliente.etapas).toEqual(trabalhista.etapas);
    expect(cliente.faq).toEqual(trabalhista.faq);
    expect(cliente.secoes).toEqual(['hero', 'sobre', 'areas', 'como-funciona', 'faq', 'localizacao', 'contato']);
    expect(avisos).toEqual([]);
  });

  it('aponta aba e linha de cada problema, todos de uma vez', async () => {
    const livro = criarPlanilha({ biblioteca });
    const ruim = {
      ...exemplo,
      email: 'sem-arroba',
      areas: [exemplo.areas[0], { titulo: 'Área sem texto-base' }],
      trajetoria: [{ ano: 'dois mil', texto: 'Inscrição.' }],
    };
    preencher(livro, ruim as unknown as Record<string, unknown>, 'Slug Ruim');
    livro.getWorksheet('Checklist OAB')!.getCell(3, 2).value = 'Não';
    const lido = await idaEVolta(livro);
    let erro: unknown;
    try {
      lerPlanilha(lido, { raiz, biblioteca });
    } catch (e) {
      erro = e;
    }
    expect(erro).toBeInstanceOf(ErroCliente);
    const mensagem = (erro as Error).message;
    expect(mensagem).toMatch(/Dados, linha 2 \(slug\)/);
    expect(mensagem).toMatch(/Dados, linha \d+ \(email\): e-mail inválido/);
    expect(mensagem).toMatch(/Áreas, linha 5 \(resumo\): campo obrigatório/);
    expect(mensagem).toMatch(/Trajetória, linha 4 \(ano\)/);
  });

  it('avisa sobre item do checklist sem "Sim"', async () => {
    const livro = criarPlanilha({ biblioteca });
    preencher(livro, exemplo as unknown as Record<string, unknown>, 'marina-teles');
    livro.getWorksheet('Checklist OAB')!.getCell(3, 2).value = 'Não';
    const { avisos } = lerPlanilha(await idaEVolta(livro), { raiz, biblioteca });
    expect(avisos).toEqual([expect.stringMatching(/Checklist OAB: itens sem "Sim" nas linhas 3;/)]);
  });

  it('ignora chave desconhecida na aba Dados', async () => {
    const livro = criarPlanilha({ biblioteca });
    preencher(livro, exemplo as unknown as Record<string, unknown>, 'marina-teles');
    livro.getWorksheet('Dados')!.addRow(['', '__proto__.poluido', '', 'sim']);
    const { cliente } = lerPlanilha(await idaEVolta(livro), { raiz, biblioteca });
    expect(cliente).toEqual(exemplo);
    expect(({} as Record<string, unknown>).poluido).toBeUndefined();
  });
});
