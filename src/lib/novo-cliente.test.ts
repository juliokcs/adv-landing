import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { carregarBiblioteca } from './biblioteca';
import { carregarCliente } from './cliente';
import { entrevistar, normalizarWhatsapp, salvarCliente, type Pergunta } from './novo-cliente';
import { ErroCliente } from './schema';

/** Responde por id; lista = respostas sucessivas à mesma pergunta; sem resposta = aceita o padrão. */
function roteiro(respostas: Record<string, string | string[]>) {
  const feitas: Pergunta[] = [];
  const avisos: string[] = [];
  const perguntar = async (p: Pergunta) => {
    feitas.push(p);
    if (feitas.filter((f) => f.id === p.id).length > 5) throw new Error(`pergunta "${p.id}" repetida demais: ${avisos.at(-1)}`);
    const r = respostas[p.id];
    if (Array.isArray(r)) return r.shift() ?? '';
    return r ?? '';
  };
  return { perguntar, avisar: (m: string) => avisos.push(m), feitas, avisos };
}

const BASICO = {
  nome: 'Ana Lúcia Prado',
  'oab.numero': '123456',
  'oab.uf': 'PR',
  areas: 'Direito de Família, Direito Previdenciário',
  'endereco.logradouro': 'Rua XV de Novembro',
  'endereco.numero': '100',
  'endereco.bairro': 'Centro',
  'endereco.cidade': 'Curitiba',
  'endereco.cep': '80020-310',
  email: 'contato@anaprado.adv.br',
  whatsapp: '(41) 99876-5432',
};

function raizVazia() {
  return mkdtempSync(join(tmpdir(), 'adv-novo-'));
}

describe('normalizarWhatsapp', () => {
  it('tira a formatação e acrescenta o DDI 55 quando falta', () => {
    expect(normalizarWhatsapp('(41) 99876-5432')).toBe('5541998765432');
    expect(normalizarWhatsapp('+55 41 99876-5432')).toBe('5541998765432');
    expect(normalizarWhatsapp('41 3333-4444')).toBe('554133334444');
  });
});

describe('entrevistar', () => {
  it('monta um cliente válido só com o essencial, usando os padrões', async () => {
    const { perguntar, avisar } = roteiro(BASICO);
    const { slug, cliente } = await entrevistar(perguntar, { raiz: raizVazia(), avisar });

    expect(slug).toBe('ana-lucia-prado');
    expect(cliente.tema).toBe('classico-editorial');
    expect(cliente.site).toBe('https://ana-lucia-prado.adv.br');
    expect(cliente.endereco.uf).toBe('PR');
    expect(cliente.whatsapp).toBe('5541998765432');
    expect(cliente.areas.map((a) => a.titulo)).toEqual(['Direito de Família', 'Direito Previdenciário']);
    expect(cliente.areas.every((a) => a.resumo.length > 0)).toBe(true);
    expect(cliente.bio).toContain('Curitiba/PR');
    expect(cliente.secoes).toEqual(['hero', 'sobre', 'areas', 'como-funciona', 'faq', 'localizacao', 'contato']);
    expect(cliente.depoimentos.ativo).toBe(false);
    expect(cliente.cnpj).toBeUndefined();
  });

  it('inclui o manifesto nas seções padrão quando informado', async () => {
    const { perguntar } = roteiro({ ...BASICO, manifesto: 'Orientação jurídica clara.' });
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia() });
    expect(cliente.secoes).toEqual(['hero', 'manifesto', 'sobre', 'areas', 'como-funciona', 'faq', 'localizacao', 'contato']);
  });

  it('parte da biblioteca para resumo, descrição, etapas e FAQ das áreas reconhecidas', async () => {
    const { perguntar } = roteiro(BASICO);
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia() });
    const area = (id: string) => carregarBiblioteca().find((a) => a.id === id)!;
    const [familia, previdenciario] = [area('familia'), area('previdenciario')];
    expect(cliente.areas[0]).toEqual({ titulo: 'Direito de Família', resumo: familia.resumo, descricao: familia.descricao });
    expect(cliente.etapas).toEqual(familia.etapas);
    expect(cliente.faq).toEqual([...familia.faq, ...previdenciario.faq]);
  });

  it('divide uma área única nos serviços da biblioteca quando aceito', async () => {
    const { perguntar } = roteiro({ ...BASICO, areas: 'Trabalhista' });
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia() });
    const trabalhista = carregarBiblioteca().find((a) => a.id === 'trabalhista')!;
    expect(cliente.areas).toEqual(trabalhista.servicos);
    expect(cliente.bio).toBe('Advocacia em Direito do Trabalho em Curitiba/PR.');
  });

  it('mantém a área única como está quando o cliente recusa os serviços', async () => {
    const { perguntar } = roteiro({ ...BASICO, areas: 'Trabalhista', servicos: 'n' });
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia() });
    expect(cliente.areas.map((a) => a.titulo)).toEqual(['Trabalhista']);
  });

  it('usa o padrão genérico e não cria etapas nem FAQ para área fora da biblioteca', async () => {
    const { perguntar } = roteiro({ ...BASICO, areas: 'Direito Tributário' });
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia() });
    expect(cliente.areas).toEqual([{ titulo: 'Direito Tributário', resumo: 'Orientação e acompanhamento em Direito Tributário.' }]);
    expect(cliente.etapas).toEqual([]);
    expect(cliente.secoes).toEqual(['hero', 'sobre', 'areas', 'localizacao', 'contato']);
  });

  it('aceita o tema pelo número da lista', async () => {
    const { perguntar } = roteiro({ ...BASICO, tema: '4' });
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia() });
    expect(cliente.tema).toBe('humano-proximo');
  });

  it('aceita UF em minúsculas', async () => {
    const { perguntar, avisos, avisar } = roteiro({ ...BASICO, 'oab.uf': 'pr' });
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia(), avisar });
    expect(cliente.oab.uf).toBe('PR');
    expect(avisos).toEqual([]);
  });

  it('repete a pergunta quando a resposta é inválida e mostra o motivo', async () => {
    const { perguntar, avisar, feitas, avisos } = roteiro({ ...BASICO, email: ['contato@', 'contato@anaprado.adv.br'] });
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia(), avisar });
    expect(cliente.email).toBe('contato@anaprado.adv.br');
    expect(feitas.filter((p) => p.id === 'email')).toHaveLength(2);
    expect(avisos).toContain('e-mail inválido');
  });

  it('recusa slug de cliente que já existe', async () => {
    const raiz = raizVazia();
    mkdirSync(join(raiz, 'ana-lucia-prado'));
    const { perguntar, avisos, avisar } = roteiro({ ...BASICO, slug: ['', 'ana-prado'] });
    const { slug } = await entrevistar(perguntar, { raiz, avisar });
    expect(slug).toBe('ana-prado');
    expect(avisos.some((a) => a.includes('já existe'))).toBe(true);
  });

  it('repete as seções quando uma seção ligada não tem conteúdo', async () => {
    const { perguntar, avisos, avisar } = roteiro({ ...BASICO, secoes: ['hero, sobre, diferenciais', 'hero, sobre, contato'] });
    const { cliente } = await entrevistar(perguntar, { raiz: raizVazia(), avisar });
    expect(cliente.secoes).toEqual(['hero', 'sobre', 'contato']);
    expect(avisos.some((a) => a.includes('"diferenciais"'))).toBe(true);
  });
});

describe('salvarCliente', () => {
  it('cria a pasta com cliente.json e fotos/, carregável pelo build', async () => {
    const raiz = raizVazia();
    const { perguntar } = roteiro(BASICO);
    const { slug, cliente } = await entrevistar(perguntar, { raiz });

    const arquivo = salvarCliente(slug, cliente, raiz);

    expect(arquivo).toBe(join(raiz, slug, 'cliente.json'));
    expect(existsSync(join(raiz, slug, 'fotos'))).toBe(true);
    expect(JSON.parse(readFileSync(arquivo, 'utf8')).nome).toBe('Ana Lúcia Prado');
    expect(carregarCliente(slug, raiz).nome).toBe('Ana Lúcia Prado');
  });

  it('não sobrescreve cliente existente', async () => {
    const raiz = raizVazia();
    const { perguntar } = roteiro(BASICO);
    const { slug, cliente } = await entrevistar(perguntar, { raiz });
    salvarCliente(slug, cliente, raiz);
    expect(() => salvarCliente(slug, cliente, raiz)).toThrow(/já existe/);
  });

  it('não cria nada quando os dados são inválidos', () => {
    const raiz = raizVazia();
    expect(() => salvarCliente('invalido', { nome: 'X' }, raiz)).toThrow(ErroCliente);
    expect(existsSync(join(raiz, 'invalido'))).toBe(false);
  });
});
