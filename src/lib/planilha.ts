import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { carregarBiblioteca, encontrarArea, type AreaModelo } from './biblioteca.ts';
import { normalizarWhatsapp } from './novo-cliente.ts';
import { ErroCliente, MENSAGEM_WHATSAPP, SECOES, TEMAS, UFS, analisarCliente, type Cliente, type Secao } from './schema.ts';

/**
 * Planilha de briefing (`docs/entregaveis/briefing-cliente.xlsx`): definição das abas,
 * geração do arquivo e leitura de volta para um `cliente.json`.
 * As colunas usam as chaves do schema (`oab.numero`, `titulo`), então gerar e ler partem da mesma lista.
 */

type Campo = {
  /** Caminho no cliente (`endereco.cep`); em tabela, relativo ao item (`oab.uf`). */
  chave: string;
  rotulo: string;
  obrigatorio?: boolean;
  /** Valor de exemplo, mostrado na linha cinza; nunca é importado. */
  exemplo: string;
  orientacao?: string;
  lista?: readonly string[];
  /** Lista é sugestão: aceita outro valor digitado. */
  listaLivre?: boolean;
  numero?: boolean;
  largura?: number;
};

type Tabela = { aba: string; campo: keyof Cliente; descricao: string; colunas: Campo[] };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const DADOS: Campo[] = [
  { chave: 'slug', rotulo: 'Identificador do site', obrigatorio: true, exemplo: 'marina-teles', orientacao: 'Letras minúsculas, números e hífens. Vira o nome da pasta e do projeto.' },
  { chave: 'nome', rotulo: 'Nome completo', obrigatorio: true, exemplo: 'Marina Albuquerque Teles', orientacao: 'Como aparece na OAB. Para sociedade, a razão social.' },
  { chave: 'tema', rotulo: 'Tema visual', obrigatorio: true, exemplo: 'classico-editorial', lista: TEMAS, orientacao: 'Veja os quatro temas no Guia de Marca.' },
  { chave: 'site', rotulo: 'Endereço do site', obrigatorio: true, exemplo: 'https://marinateles.adv.br', orientacao: 'Com https://. Sem domínio ainda, deixe o sugerido pela equipe.' },
  { chave: 'oab.numero', rotulo: 'Número da OAB', obrigatorio: true, exemplo: '98.765' },
  { chave: 'oab.uf', rotulo: 'UF da OAB', obrigatorio: true, exemplo: 'MG', lista: UFS },
  { chave: 'cnpj', rotulo: 'CNPJ', exemplo: '12.345.678/0001-95', orientacao: 'Só se houver sociedade ou empresa individual.' },
  { chave: 'bio', rotulo: 'Apresentação', obrigatorio: true, exemplo: 'Advogada inscrita na OAB/MG desde 2011, com atuação em direito empresarial e contratos.', orientacao: 'Dois ou três períodos, em tom informativo. Sem promessa, superlativo ou menção a clientes.', largura: 60 },
  { chave: 'manifesto', rotulo: 'Frase de apresentação', exemplo: 'Orientação jurídica clara, para que cada decisão seja tomada com informação suficiente.', orientacao: 'Uma frase sobre a forma de trabalhar.' },
  { chave: 'endereco.logradouro', rotulo: 'Logradouro', obrigatorio: true, exemplo: 'Avenida Afonso Pena' },
  { chave: 'endereco.numero', rotulo: 'Número', obrigatorio: true, exemplo: '1500' },
  { chave: 'endereco.complemento', rotulo: 'Complemento', exemplo: 'sala 804' },
  { chave: 'endereco.bairro', rotulo: 'Bairro', obrigatorio: true, exemplo: 'Centro' },
  { chave: 'endereco.cidade', rotulo: 'Cidade', obrigatorio: true, exemplo: 'Belo Horizonte' },
  { chave: 'endereco.uf', rotulo: 'UF', obrigatorio: true, exemplo: 'MG', lista: UFS },
  { chave: 'endereco.cep', rotulo: 'CEP', obrigatorio: true, exemplo: '30130-005' },
  { chave: 'horario', rotulo: 'Horário de atendimento', exemplo: 'Segunda a sexta, das 9h às 18h, com hora marcada', orientacao: 'Uma linha.' },
  { chave: 'email', rotulo: 'E-mail de contato', obrigatorio: true, exemplo: 'contato@marinateles.adv.br' },
  { chave: 'telefone', rotulo: 'Telefone fixo', exemplo: '(31) 3333-0000' },
  { chave: 'whatsapp', rotulo: 'WhatsApp', obrigatorio: true, exemplo: '(31) 99999-0000', orientacao: 'Com DDD.' },
  { chave: 'mensagemWhatsapp', rotulo: 'Mensagem inicial do WhatsApp', exemplo: MENSAGEM_WHATSAPP, orientacao: 'Vazio usa a do exemplo. Só identifica a origem do contato.' },
  { chave: 'web3forms', rotulo: 'Access key do Web3Forms', exemplo: '00000000-0000-4000-8000-000000000000', orientacao: 'Opcional. Sem ela, o contato mostra só WhatsApp, e-mail e telefone.' },
  { chave: 'redes.instagram', rotulo: 'Instagram', exemplo: 'https://www.instagram.com/marinateles.adv' },
  { chave: 'redes.linkedin', rotulo: 'LinkedIn', exemplo: 'https://www.linkedin.com/in/marinateles' },
  { chave: 'redes.facebook', rotulo: 'Facebook', exemplo: 'https://www.facebook.com/marinateles.adv' },
  { chave: 'redes.youtube', rotulo: 'YouTube', exemplo: 'https://www.youtube.com/@marinateles' },
  { chave: 'fotos.retrato.arquivo', rotulo: 'Foto de retrato (arquivo)', exemplo: 'retrato.jpg', orientacao: 'Nome do arquivo enviado junto com a planilha.' },
  { chave: 'fotos.retrato.alt', rotulo: 'Foto de retrato (descrição)', exemplo: 'Marina Teles sentada à mesa do escritório', orientacao: 'O que a foto mostra, para leitores de tela.' },
  { chave: 'fotos.escritorio.arquivo', rotulo: 'Foto do escritório (arquivo)', exemplo: 'escritorio.jpg' },
  { chave: 'fotos.escritorio.alt', rotulo: 'Foto do escritório (descrição)', exemplo: 'Sala de reunião com mesa de madeira e estante de livros' },
  { chave: 'cores.primaria', rotulo: 'Cor primária', exemplo: '#1f2a44', orientacao: 'Opcional, em hexadecimal. Vazio deriva a cor do nome.' },
  { chave: 'cores.destaque', rotulo: 'Cor de destaque', exemplo: '#8a5a2b', orientacao: 'Opcional, em hexadecimal.' },
];

function tabelas(biblioteca: AreaModelo[]): Tabela[] {
  return [
    {
      aba: 'Áreas',
      campo: 'areas',
      descricao: 'Uma área por linha, ao menos uma. Área da lista com resumo e descrição vazios recebe o texto-base já revisado.',
      colunas: [
        { chave: 'titulo', rotulo: 'Área', obrigatorio: true, exemplo: 'Direito Empresarial', lista: biblioteca.map((a) => a.titulo), listaLivre: true, largura: 32 },
        { chave: 'resumo', rotulo: 'Resumo', exemplo: 'Constituição e alteração de sociedades, acordos de sócios e governança.', orientacao: 'Uma frase.', largura: 60 },
        { chave: 'descricao', rotulo: 'O que inclui', exemplo: 'Redação de contrato social e acordo de sócios, e acompanhamento de alterações na junta comercial.', largura: 70 },
      ],
    },
    {
      aba: 'Formação',
      campo: 'formacao',
      descricao: 'Cursos concluídos, do mais antigo ao mais recente. Só títulos que possam ser comprovados.',
      colunas: [
        { chave: 'curso', rotulo: 'Curso', obrigatorio: true, exemplo: 'Especialização em Direito Empresarial', largura: 45 },
        { chave: 'instituicao', rotulo: 'Instituição', obrigatorio: true, exemplo: 'Pontifícia Universidade Católica de Minas Gerais', largura: 50 },
        { chave: 'ano', rotulo: 'Ano de conclusão', exemplo: '2014', numero: true, largura: 18 },
      ],
    },
    {
      aba: 'Trajetória',
      campo: 'trajetoria',
      descricao: 'Marcos da carreira, como fatos. O ano mais antigo vira "anos de trajetória" no site.',
      colunas: [
        { chave: 'ano', rotulo: 'Ano', obrigatorio: true, exemplo: '2011', numero: true, largura: 10 },
        { chave: 'texto', rotulo: 'Marco', obrigatorio: true, exemplo: 'Inscrição na OAB/MG.', largura: 70 },
      ],
    },
    {
      aba: 'Etapas',
      campo: 'etapas',
      descricao: 'Como funciona o atendimento, de 3 a 5 passos. Vazio usa as etapas-base da primeira área da lista.',
      colunas: [
        { chave: 'titulo', rotulo: 'Etapa', obrigatorio: true, exemplo: 'Primeiro contato', largura: 28 },
        { chave: 'texto', rotulo: 'Descrição', obrigatorio: true, exemplo: 'Você descreve a situação pelo formulário ou WhatsApp, e o escritório retorna para agendar a conversa.', largura: 80 },
      ],
    },
    {
      aba: 'Diferenciais',
      campo: 'diferenciais',
      descricao: 'Forma de trabalho: fatos sobre o atendimento, sem comparação com outros advogados.',
      colunas: [
        { chave: 'titulo', rotulo: 'Item', obrigatorio: true, exemplo: 'Comunicação por escrito', largura: 32 },
        { chave: 'texto', rotulo: 'Descrição', obrigatorio: true, exemplo: 'Orientações e andamentos registrados, para consulta a qualquer momento.', largura: 80 },
      ],
    },
    {
      aba: 'Equipe',
      campo: 'equipe',
      descricao: 'Para escritórios: uma pessoa por linha. Cargo com "sócio" ou "sócia" entra no quadro de sócios.',
      colunas: [
        { chave: 'nome', rotulo: 'Nome', obrigatorio: true, exemplo: 'Rafael Costa Lima', largura: 28 },
        { chave: 'cargo', rotulo: 'Cargo', obrigatorio: true, exemplo: 'Sócio', largura: 18 },
        { chave: 'oab.numero', rotulo: 'Número da OAB', exemplo: '123.456', largura: 16 },
        { chave: 'oab.uf', rotulo: 'UF da OAB', exemplo: 'MG', lista: UFS, largura: 12 },
        { chave: 'formacao', rotulo: 'Formação', exemplo: 'Mestre em Direito Civil (UFMG)', orientacao: 'Uma linha.', largura: 32 },
        { chave: 'areas', rotulo: 'Áreas', exemplo: 'Contratos; Direito Empresarial', orientacao: 'Separadas por ponto e vírgula.', largura: 32 },
        { chave: 'bio', rotulo: 'Apresentação', exemplo: 'Atua em contratos empresariais e societário.', largura: 50 },
        { chave: 'foto.arquivo', rotulo: 'Foto (arquivo)', exemplo: 'rafael.jpg', largura: 18 },
        { chave: 'foto.alt', rotulo: 'Foto (descrição)', exemplo: 'Rafael Lima de terno cinza, em frente à estante', largura: 40 },
      ],
    },
    {
      aba: 'FAQ',
      campo: 'faq',
      descricao: 'Perguntas frequentes, com respostas informativas. Vazio usa as perguntas-base das áreas da lista.',
      colunas: [
        { chave: 'pergunta', rotulo: 'Pergunta', obrigatorio: true, exemplo: 'O atendimento pode ser feito à distância?', largura: 50 },
        { chave: 'resposta', rotulo: 'Resposta', obrigatorio: true, exemplo: 'Sim. Reuniões podem ocorrer por videochamada, e documentos podem ser enviados em formato digital.', largura: 80 },
      ],
    },
    {
      aba: 'Seções',
      campo: 'secoes',
      descricao: 'Seções da página, na ordem em que aparecem. Vazio usa a ordem padrão.',
      colunas: [
        { chave: 'secao', rotulo: 'Seção', obrigatorio: true, exemplo: 'hero', lista: SECOES, largura: 22 },
      ],
    },
  ];
}

const ABA_DADOS = 'Dados';
const ABA_CHECKLIST = 'Checklist OAB';
/** Linhas de cabeçalho das tabelas: rótulo, chave do schema e exemplo. Os dados começam depois. */
const LINHA_CHAVE = 2;
const PRIMEIRA_LINHA = 4;
const LINHAS_VALIDADAS = 100;

const FONTE = 'Arial';
const COR = { tinta: 'FF1B1A1F', cinza: 'FF6B6B6B', cabecalho: 'FFE8E4DA', obrigatorio: 'FFFFF2B3', exemplo: 'FFF3F3F3' };
const preenchimento = (argb: string): ExcelJS.Fill => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });

/** Itens "- [ ] **Título.** texto" de `docs/checklist-oab.md`, sem marcação Markdown. */
export function itensChecklist(arquivo = new URL('../../docs/checklist-oab.md', import.meta.url)): string[] {
  return readFileSync(arquivo, 'utf8')
    .split('\n')
    .filter((linha) => linha.startsWith('- [ ] '))
    .map((linha) => linha.slice(6).replace(/\*\*|`/g, '').trim());
}

function validacao(campo: Campo): ExcelJS.DataValidation | undefined {
  if (!campo.lista) return undefined;
  return {
    type: 'list',
    allowBlank: true,
    formulae: [`"${campo.lista.join(',')}"`],
    showErrorMessage: true,
    errorStyle: campo.listaLivre ? 'information' : 'stop',
    errorTitle: campo.rotulo,
    error: campo.listaLivre ? 'Valor fora da lista: será usado como digitado.' : 'Escolha um valor da lista.',
  };
}

const rotulo = (campo: Campo) => (campo.obrigatorio ? `${campo.rotulo} *` : campo.rotulo);

/** Gera a planilha em branco, com instruções, listas suspensas e uma linha de exemplo por aba. */
export function criarPlanilha({ biblioteca = carregarBiblioteca(), checklist = itensChecklist() } = {}): ExcelJS.Workbook {
  const livro = new ExcelJS.Workbook();
  livro.creator = 'adv-landing';
  const fonte = { name: FONTE, size: 10, color: { argb: COR.tinta } };
  const definicoes = tabelas(biblioteca);

  const instrucoes = livro.addWorksheet('Instruções', { properties: { tabColor: { argb: 'FF1B1A1F' } } });
  instrucoes.getColumn(1).width = 110;
  const linhasInstrucao: [string, 'titulo' | 'secao' | 'texto' | 'obrigatorio' | 'exemplo'][] = [
    ['Briefing do site', 'titulo'],
    ['Esta planilha reúne tudo o que aparece no site. Preencha as abas e devolva o arquivo; fotos vão em arquivos separados, com os nomes indicados aqui.', 'texto'],
    ['Como preencher', 'secao'],
    ['Campos marcados com * e com fundo amarelo são obrigatórios. Os demais podem ficar vazios.', 'obrigatorio'],
    ['A linha cinza de cada aba é só exemplo do formato esperado e não entra no site. Escreva a partir da linha seguinte.', 'exemplo'],
    ['Campos com seta oferecem uma lista: tema, UF, área e seção. Em "Área", você pode digitar outra que não esteja na lista.', 'texto'],
    ['Não altere as linhas de cabeçalho nem a coluna "Chave": elas ligam cada campo ao site.', 'texto'],
    ['Abas', 'secao'],
    [`${ABA_DADOS}: identificação, OAB, apresentação, endereço, contato, redes, fotos e cores. Uma informação por linha, na coluna "Valor".`, 'texto'],
    ...definicoes.map(({ aba, descricao }) => [`${aba}: ${descricao}`, 'texto'] as [string, 'texto']),
    [`${ABA_CHECKLIST}: confirme cada item com "Sim" antes de devolver a planilha.`, 'texto'],
    ['Publicidade da advocacia', 'secao'],
    ['O site segue o Provimento 205/2021 da OAB: texto informativo e sóbrio. Não use promessa de resultado, preço, gratuidade, superlativos ("o melhor"), comparação com colegas, nome de clientes ou casos concretos.', 'texto'],
    ['"Especialista" só com título certificado. Sem título, use "atuação em".', 'texto'],
    ['Depoimentos de clientes ficam desligados. Se quiser incluí-los, fale com a equipe: cada um exige autorização registrada e não pode falar de resultado.', 'texto'],
  ];
  for (const [texto, tipo] of linhasInstrucao) {
    const linha = instrucoes.addRow([texto]);
    const celula = linha.getCell(1);
    celula.alignment = { wrapText: true, vertical: 'top' };
    celula.font = { ...fonte, ...(tipo === 'titulo' ? { size: 16, bold: true } : tipo === 'secao' ? { size: 12, bold: true } : {}) };
    if (tipo === 'obrigatorio') celula.fill = preenchimento(COR.obrigatorio);
    if (tipo === 'exemplo') {
      celula.fill = preenchimento(COR.exemplo);
      celula.font = { ...fonte, italic: true, color: { argb: COR.cinza } };
    }
    if (tipo === 'secao') linha.height = 24;
  }

  const dados = livro.addWorksheet(ABA_DADOS, { views: [{ state: 'frozen', ySplit: 1 }] });
  dados.columns = [
    { header: 'Campo', width: 30 },
    { header: 'Chave', width: 24 },
    { header: 'Obrigatório', width: 12 },
    { header: 'Valor', width: 55 },
    { header: 'Exemplo e orientação', width: 70 },
  ];
  for (const campo of DADOS) {
    const exemplo = `Ex.: ${campo.exemplo}${campo.orientacao ? `\n${campo.orientacao}` : ''}`;
    const linha = dados.addRow([rotulo(campo), campo.chave, campo.obrigatorio ? 'Sim' : 'Não', null, exemplo]);
    linha.font = fonte;
    linha.alignment = { wrapText: true, vertical: 'top' };
    linha.getCell(2).font = { ...fonte, color: { argb: COR.cinza } };
    linha.getCell(5).font = { ...fonte, italic: true, color: { argb: COR.cinza } };
    const valor = linha.getCell(4);
    valor.numFmt = '@';
    if (campo.obrigatorio) valor.fill = preenchimento(COR.obrigatorio);
    const lista = validacao(campo);
    if (lista) valor.dataValidation = lista;
  }
  estilizarCabecalho(dados.getRow(1), fonte);

  for (const tabela of definicoes) {
    const aba = livro.addWorksheet(tabela.aba, { views: [{ state: 'frozen', ySplit: PRIMEIRA_LINHA - 1 }] });
    aba.columns = tabela.colunas.map((c) => ({ width: c.largura ?? 30 }));
    estilizarCabecalho(aba.addRow(tabela.colunas.map(rotulo)), fonte);
    const chaves = aba.addRow(tabela.colunas.map((c) => c.chave));
    chaves.font = { ...fonte, size: 8, color: { argb: COR.cinza } };
    const exemplo = aba.addRow(tabela.colunas.map((c) => `Ex.: ${c.exemplo}${c.orientacao ? ` (${c.orientacao})` : ''}`));
    exemplo.font = { ...fonte, italic: true, color: { argb: COR.cinza } };
    exemplo.alignment = { wrapText: true, vertical: 'top' };
    exemplo.eachCell((celula) => (celula.fill = preenchimento(COR.exemplo)));
    tabela.colunas.forEach((campo, i) => {
      const lista = validacao(campo);
      for (let n = PRIMEIRA_LINHA; n < PRIMEIRA_LINHA + LINHAS_VALIDADAS; n++) {
        const celula = aba.getCell(n, i + 1);
        celula.font = fonte;
        celula.alignment = { wrapText: true, vertical: 'top' };
        if (!campo.numero) celula.numFmt = '@';
        if (lista) celula.dataValidation = lista;
      }
      if (campo.obrigatorio) aba.getCell(1, i + 1).fill = preenchimento(COR.obrigatorio);
    });
  }

  const checklistAba = livro.addWorksheet(ABA_CHECKLIST, { views: [{ state: 'frozen', ySplit: 1 }] });
  checklistAba.columns = [
    { header: 'Item (Provimento 205/2021 e Código de Ética da OAB)', width: 110 },
    { header: 'Confirmado *', width: 14 },
  ];
  estilizarCabecalho(checklistAba.getRow(1), fonte);
  checklistAba.getCell(1, 2).fill = preenchimento(COR.obrigatorio);
  for (const item of checklist) {
    const linha = checklistAba.addRow([item, null]);
    linha.font = fonte;
    linha.alignment = { wrapText: true, vertical: 'top' };
    const resposta = linha.getCell(2);
    resposta.fill = preenchimento(COR.obrigatorio);
    resposta.dataValidation = validacao({ chave: 'confirmado', rotulo: 'Confirmado', exemplo: 'Sim', lista: ['Sim', 'Não'] })!;
  }
  return livro;
}

function estilizarCabecalho(linha: ExcelJS.Row, fonte: Partial<ExcelJS.Font>) {
  linha.font = { ...fonte, bold: true };
  linha.alignment = { wrapText: true, vertical: 'middle' };
  linha.height = 28;
  linha.eachCell((celula) => {
    celula.fill = preenchimento(COR.cabecalho);
    celula.border = { bottom: { style: 'thin', color: { argb: COR.cinza } } };
  });
}

// ---------------------------------------------------------------------------
// Leitura

/** Texto da célula como o usuário vê (resolve hiperlink, rich text e número). */
function textoCelula(celula: ExcelJS.Cell): string {
  return celula.text.trim();
}

/** Grava `valor` em `alvo` seguindo o caminho com pontos; vazio não cria nada. */
function definir(alvo: Record<string, unknown>, caminho: string, valor: unknown) {
  if (valor === undefined || valor === '') return;
  const partes = caminho.split('.');
  let atual = alvo;
  for (const parte of partes.slice(0, -1)) atual = (atual[parte] ??= {}) as Record<string, unknown>;
  atual[partes.at(-1)!] = valor;
}

const inteiro = (v: string) => (/^\d+$/.test(v) ? Number(v) : v);

type Origem = { aba: string; linha: number; coluna?: string };

export type ResultadoPlanilha = { slug: string; cliente: Cliente; avisos: string[] };

/**
 * Lê a planilha preenchida e devolve o cliente validado.
 * Lança `ErroCliente` com todos os problemas de uma vez, cada um com aba e linha.
 */
export function lerPlanilha(
  livro: ExcelJS.Workbook,
  { raiz, biblioteca = carregarBiblioteca() }: { raiz: string; biblioteca?: AreaModelo[] },
): ResultadoPlanilha {
  const problemas: string[] = [];
  const avisos: string[] = [];
  const aba = (nome: string) => {
    const planilha = livro.getWorksheet(nome);
    if (!planilha) throw new ErroCliente(`Planilha sem a aba "${nome}"; use o modelo de docs/entregaveis/briefing-cliente.xlsx.`);
    return planilha;
  };

  // Dados: chave na coluna B, valor na D.
  const dados: Record<string, unknown> = {};
  const origemDados = new Map<string, Origem>();
  // Só chaves conhecidas: a coluna vem do arquivo do cliente e vira caminho de objeto (`__proto__` não passa).
  const chavesDados = new Set(DADOS.map((c) => c.chave));
  aba(ABA_DADOS).eachRow((linha, n) => {
    const chave = textoCelula(linha.getCell(2));
    if (n === 1 || !chavesDados.has(chave)) return;
    origemDados.set(chave, { aba: ABA_DADOS, linha: n });
    definir(dados, chave, textoCelula(linha.getCell(4)));
  });
  const slug = (dados.slug as string | undefined) ?? '';
  delete dados.slug;
  const origemSlug = origemDados.get('slug');
  const ondeSlug = origemSlug ? `${ABA_DADOS}, linha ${origemSlug.linha}` : ABA_DADOS;
  if (!slug) problemas.push(`${ondeSlug} (slug): campo obrigatório`);
  else if (!SLUG.test(slug)) problemas.push(`${ondeSlug} (slug): use letras minúsculas, números e hífens`);
  else if (existsSync(join(raiz, slug))) problemas.push(`${ondeSlug} (slug): o cliente "${slug}" já existe em ${raiz}`);
  if (typeof dados.whatsapp === 'string') dados.whatsapp = normalizarWhatsapp(dados.whatsapp);
  if (typeof dados.oab === 'object') {
    const oab = dados.oab as Record<string, string>;
    if (oab.uf) oab.uf = oab.uf.toUpperCase();
  }

  // Tabelas: chaves na linha 2, dados a partir da linha 4; linha toda vazia é ignorada.
  const origemTabela = new Map<string, { aba: string; linhas: number[] }>();
  for (const tabela of tabelas(biblioteca)) {
    const planilha = aba(tabela.aba);
    const colunas = new Map<number, Campo>();
    planilha.getRow(LINHA_CHAVE).eachCell((celula, i) => {
      const campo = tabela.colunas.find((c) => c.chave === textoCelula(celula));
      if (campo) colunas.set(i, campo);
    });
    const itens: Record<string, unknown>[] = [];
    const linhas: number[] = [];
    planilha.eachRow((linha, n) => {
      if (n < PRIMEIRA_LINHA) return;
      const item: Record<string, unknown> = {};
      for (const [i, campo] of colunas) {
        const texto = textoCelula(linha.getCell(i));
        if (!texto) continue;
        const valor =
          campo.numero ? inteiro(texto)
          : campo.chave === 'areas' ? texto.split(';').map((t) => t.trim()).filter(Boolean)
          : campo.chave === 'oab.uf' ? texto.toUpperCase()
          : texto;
        definir(item, campo.chave, valor);
      }
      if (Object.keys(item).length) {
        itens.push(item);
        linhas.push(n);
      }
    });
    origemTabela.set(tabela.campo, { aba: tabela.aba, linhas });
    dados[tabela.campo] = tabela.campo === 'secoes' ? itens.map((i) => i.secao) : itens;
  }

  // Textos-base da biblioteca para o que ficou vazio, como no `npm run novo-cliente`.
  const areas = dados.areas as { titulo?: string; resumo?: string; descricao?: string }[];
  const modelos = areas.map((a) => (a.titulo ? encontrarArea(a.titulo, biblioteca) : undefined));
  // Só área sem nenhum texto: resumo digitado com descrição vazia é escolha do cliente.
  areas.forEach((area, i) => {
    if (area.resumo || area.descricao || !modelos[i]) return;
    area.resumo = modelos[i].resumo;
    area.descricao = modelos[i].descricao;
  });
  const reconhecidos = [...new Set(modelos.filter((m) => m !== undefined))];
  if (!(dados.etapas as unknown[]).length) dados.etapas = reconhecidos[0]?.etapas ?? [];
  if (!(dados.faq as unknown[]).length) dados.faq = reconhecidos.flatMap((m) => m.faq);
  if (!(dados.secoes as unknown[]).length) {
    const tem = (campo: string) => Boolean((dados[campo] as unknown[] | string | undefined)?.length);
    const opcionais: [Secao, string][] = [
      ['manifesto', 'manifesto'],
      ['como-funciona', 'etapas'],
      ['diferenciais', 'diferenciais'],
      ['equipe', 'equipe'],
      ['faq', 'faq'],
    ];
    const ligada = (secao: Secao) => opcionais.some(([s, campo]) => s === secao && tem(campo));
    const ordem: Secao[] = ['hero', 'manifesto', 'sobre', 'areas', 'como-funciona', 'diferenciais', 'equipe', 'faq', 'localizacao', 'contato'];
    dados.secoes = ordem.filter((secao) => !opcionais.some(([s]) => s === secao) || ligada(secao));
  }

  // Checklist: só aviso; a decisão de publicar é humana.
  const pendentes: number[] = [];
  aba(ABA_CHECKLIST).eachRow((linha, n) => {
    if (n > 1 && textoCelula(linha.getCell(1)) && textoCelula(linha.getCell(2)).toLowerCase() !== 'sim') pendentes.push(n);
  });
  if (pendentes.length) avisos.push(`${ABA_CHECKLIST}: itens sem "Sim" nas linhas ${pendentes.join(', ')}; revise antes de publicar.`);

  const resultado = analisarCliente(dados);
  for (const { caminho, mensagem } of resultado.problemas ?? []) problemas.push(`${localizar(caminho, origemDados, origemTabela)}: ${mensagem}`);
  if (problemas.length || !resultado.cliente) {
    throw new ErroCliente(`Planilha com ${problemas.length} problema(s):\n${problemas.map((p) => `  - ${p}`).join('\n')}`);
  }
  return { slug, cliente: resultado.cliente, avisos };
}

/** `areas[1].resumo` → "Áreas, linha 5 (resumo)"; `endereco.cep` → "Dados, linha 16 (endereco.cep)". */
function localizar(caminho: string, dados: Map<string, Origem>, tabelas: Map<string, { aba: string; linhas: number[] }>): string {
  const item = /^(\w+)\[(\d+)\]\.?(.*)$/.exec(caminho);
  if (item) {
    const [, campo, indice, resto] = item;
    const tabela = tabelas.get(campo!);
    const linha = tabela?.linhas[Number(indice)];
    if (tabela && linha) return `${tabela.aba}, linha ${linha}${resto ? ` (${resto})` : ''}`;
  }
  const tabela = tabelas.get(caminho);
  if (tabela) return `${tabela.aba} (${caminho})`;
  // Objeto inteiro ausente (`endereco`) aponta para a linha do primeiro campo dele.
  const origem = dados.get(caminho) ?? [...dados].find(([chave]) => chave.startsWith(`${caminho}.`))?.[1];
  if (origem) return `${origem.aba}, linha ${origem.linha} (${caminho})`;
  return caminho || 'planilha';
}

/** Abre o arquivo `.xlsx` e lê como `lerPlanilha`. */
export async function importarPlanilha(arquivo: string, opcoes: { raiz: string; biblioteca?: AreaModelo[] }): Promise<ResultadoPlanilha> {
  if (!existsSync(arquivo)) throw new ErroCliente(`Arquivo não encontrado: ${arquivo}`);
  const livro = new ExcelJS.Workbook();
  await livro.xlsx.readFile(arquivo);
  return lerPlanilha(livro, opcoes);
}
