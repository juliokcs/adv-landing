/**
 * Lint OAB: procura nos textos do cliente os termos vedados pelo Provimento
 * 205/2021 e pelo Código de Ética. A tabela de referência, com os
 * fundamentos, está em `docs/checklist-oab.md`.
 *
 * Os padrões são escritos para texto normalizado (minúsculo e sem acento),
 * porque `\b` do JavaScript não reconhece letra acentuada como parte da
 * palavra.
 *
 * Nível `erro` é expressão de propaganda sem uso legítimo no site e falha o
 * check. Nível `aviso` é termo que também aparece em texto técnico
 * ("justiça gratuita", "a Constituição garante", "ação de indenização"): o
 * lint mostra, e a revisão humana decide.
 */

export type Nivel = 'erro' | 'aviso';

export type Categoria =
  | 'superlativo'
  | 'comparação'
  | 'promessa de resultado'
  | 'resultado'
  | 'preço e gratuidade'
  | 'mercantilismo'
  | 'incentivo ao litígio'
  | 'clientes e casos'
  | 'ostentação e prêmios'
  | 'especialidade';

type Regra = { categoria: Categoria; nivel: Nivel; padrao: RegExp; termo?: string };

export type Achado = { categoria: Categoria; nivel: Nivel; termo: string; trecho: string };
export type AchadoEmCampo = Achado & { campo: string };

const r = (categoria: Categoria, nivel: Nivel, padrao: RegExp, termo?: string): Regra => ({ categoria, nivel, padrao, termo });

const REGRAS: Regra[] = [
  r('superlativo', 'erro', /\bmais (renomad|conceituad|experient|premiad|respeitad|qualificad|competent)\w*/),
  r('superlativo', 'erro', /\bmelhor(es)? (escritorio|advogad[oa]|banca)s?\b/),
  r('superlativo', 'erro', /\bnumero 1\b/),
  r('superlativo', 'erro', /\b(top|imbativel|imbativeis|incomparavel|insuperavel|inigualavel)\b/),
  r('superlativo', 'erro', /\bexcelencia (comprovada|reconhecida)\b/),
  r('superlativo', 'erro', /\bunic[oa] (escritorio|advogad[oa])\b/),
  r('superlativo', 'aviso', /\b(o|a|os|as) (melhor|melhores|maior|maiores)\b/),
  r('superlativo', 'aviso', /\blider(es|anca)?\b/),
  r('superlativo', 'aviso', /\breferencia (em|no|na)\b/),

  r('comparação', 'erro', /\bdiferente (dos|de outros) (escritorios|advogados)\b/),
  r('comparação', 'erro', /\bao contrario (de outros|dos demais)\b/),
  r('comparação', 'erro', /\bmais (barat|rapid|eficient)[oae]s? (que|do que)\b/),

  r('promessa de resultado', 'erro', /\bgarantimos\b/),
  r('promessa de resultado', 'erro', /\b(sucesso|resultado|vitoria|exito) garantid[oa]\b/),
  r('promessa de resultado', 'erro', /\bganh(e|ar|amos) (a sua|sua|a) (causa|acao|processo)\b/),
  r('promessa de resultado', 'erro', /\bcausa ganha\b/),
  r('promessa de resultado', 'erro', /\btaxa de (exito|sucesso|vitorias?)\b/),
  r('promessa de resultado', 'erro', /\bresolv(emos|e) (o )?(seu|sua) (problema|caso|causa)\b/),
  r('promessa de resultado', 'erro', /\bvoce (vai|ira) (ganhar|receber)\b/),
  r('promessa de resultado', 'aviso', /\bgarant(e|em|ia|ias|id[oa]s?)\b/),

  // Termos de resultado; todos eles reprovam depoimento (`termosDeResultado`).
  r('resultado', 'aviso', /\bganh(ei|amos|ou|aram|ar|ando|o|a)\b/, 'ganhar'),
  r('resultado', 'aviso', /\bvenc(i|emos|eu|eram|er|endo)\b/, 'vencer'),
  r('resultado', 'aviso', /\bvitorias?\b/, 'vitória'),
  r('resultado', 'aviso', /\bexito\b/, 'êxito'),
  r('resultado', 'aviso', /\bresultados?\b/, 'resultado'),
  r('resultado', 'aviso', /\bindenizac(ao|oes)\b/, 'indenização'),
  r('resultado', 'aviso', /\babsolv(i|ido|ida|icao|eu|eram)\b/, 'absolvição'),
  r('resultado', 'aviso', /\brecuper(ei|amos|ou|aram|ar)\b/, 'recuperar'),
  r('resultado', 'erro', /\bsentenca\s+favoravel\b/, 'sentença favorável'),
  r('resultado', 'aviso', /r\$\s*\d|\d\s*%/, 'valor ou percentual'),

  r('preço e gratuidade', 'erro', /\b(consulta|avaliacao|atendimento|analise|orientacao)s?( inicial| iniciais)? (gratis|gratuit[oa]s?)\b/),
  r('preço e gratuidade', 'erro', /\b(gratis|de graca)\b/),
  r('preço e gratuidade', 'erro', /\bpreco (justo|baixo|acessivel|competitivo)\b/),
  r('preço e gratuidade', 'erro', /\bhonorarios (a partir|acessiveis|baixos|reduzidos|justos)\b/),
  r('preço e gratuidade', 'erro', /\bso paga (se|quando) ganhar\b/),
  r('preço e gratuidade', 'aviso', /\b(gratuit[oa]s?|sem custo|descontos?|promocao|promocoes|parcel(amos|e|amento|ado))\b/),

  r('mercantilismo', 'erro', /\b(contrate|ligue|chame|fale) (ja|agora)\b/),
  r('mercantilismo', 'erro', /\b(nao perca|ultimas vagas|vagas limitadas|imperdivel|por tempo limitado)\b/),
  r('mercantilismo', 'aviso', /\b(aproveite|ofertas?)\b/),

  r('incentivo ao litígio', 'erro', /\bentre na justica (agora|ja|hoje)\b/),
  r('incentivo ao litígio', 'erro', /\bvoce (pode ter|tem) (dinheiro|valores?) a receber\b/),
  r('incentivo ao litígio', 'erro', /\bnao deixe (seu dinheiro|seus direitos)\b/),
  r('incentivo ao litígio', 'aviso', /\bprocesse\b/),

  r('clientes e casos', 'erro', /\bnossos clientes (incluem|como)\b/),
  r('clientes e casos', 'erro', /\batendemos (empresas|clientes) como\b/),
  r('clientes e casos', 'erro', /\+ ?\d+ clientes\b/),
  r('clientes e casos', 'erro', /\bmais de [\d.]+ (clientes|casos|processos|causas|acoes)\b/),
  r('clientes e casos', 'erro', /\bclientes? noss[oa]s?\b/),
  r('clientes e casos', 'aviso', /\bcasos? rea(l|is)\b/),

  r('ostentação e prêmios', 'erro', /\beleit[oa]s? (o|a|um dos|uma das|entre)\b/),
  r('ostentação e prêmios', 'erro', /\bestrutura de luxo\b/),
  r('ostentação e prêmios', 'aviso', /\b(premiad[oa]s?|ranking)\b/),

  // Exige título certificado ou notória especialização; só a revisão humana confere.
  r('especialidade', 'aviso', /\bespecialistas?\b/),
];

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Até duas palavras de cada lado do termo, com reticências onde o texto continua. */
function trecho(texto: string, inicio: number, fim: number): string {
  const antes = texto.slice(0, inicio).split(/\s+/).filter(Boolean);
  const depois = texto.slice(fim).split(/\s+/).filter(Boolean);
  const esquerda = antes.slice(-2).join(' ');
  const direita = depois.slice(0, 2).join(' ');
  return [
    antes.length > 2 ? '…' : '',
    esquerda && esquerda + (/\s/.test(texto[inicio - 1]) ? ' ' : ''),
    texto.slice(inicio, fim),
    direita && (/\s/.test(texto[fim]) ? ' ' : '') + direita,
    depois.length > 2 ? '…' : '',
  ].join('');
}

type Ocorrencia = Achado & { inicio: number; fim: number };

/** Primeira ocorrência de cada regra, na ordem da tabela. */
function encontrar(texto: string): Ocorrencia[] {
  // NFC antes de normalizar: assim cada letra ocupa a mesma posição nas duas versões.
  const original = texto.normalize('NFC');
  const limpo = normalizar(original);
  return REGRAS.flatMap(({ categoria, nivel, padrao, termo }) => {
    const m = padrao.exec(limpo);
    if (!m) return [];
    const inicio = m.index;
    const fim = inicio + m[0].length;
    return [{ categoria, nivel, termo: termo ?? original.slice(inicio, fim), trecho: trecho(original, inicio, fim), inicio, fim }];
  });
}

/** Termos vedados ou suspeitos no texto; aviso sobre trecho que já é erro não se repete. */
export function verificarTexto(texto: string): Achado[] {
  const ocorrencias = encontrar(texto);
  const erros = ocorrencias.filter((o) => o.nivel === 'erro');
  return ocorrencias
    .filter((o) => o.nivel === 'erro' || !erros.some((e) => o.inicio < e.fim && e.inicio < o.fim))
    .map(({ inicio: _i, fim: _f, ...achado }) => achado);
}

/** Termos de resultado no texto (vazio quando limpo); o schema reprova depoimento com qualquer um deles. */
export function termosDeResultado(texto: string): string[] {
  return encontrar(texto)
    .filter((o) => o.categoria === 'resultado')
    .map((o) => o.termo);
}

/** Percorre todos os textos do `cliente.json`, com o caminho de cada campo (`areas[0].descricao`). */
export function verificarCliente(dados: unknown): AchadoEmCampo[] {
  const achados: AchadoEmCampo[] = [];
  const visitar = (valor: unknown, campo: string) => {
    if (typeof valor === 'string') {
      for (const a of verificarTexto(valor)) achados.push({ ...a, campo });
    } else if (Array.isArray(valor)) {
      valor.forEach((item, i) => visitar(item, `${campo}[${i}]`));
    } else if (valor && typeof valor === 'object') {
      for (const [chave, item] of Object.entries(valor)) visitar(item, campo ? `${campo}.${chave}` : chave);
    }
  };
  visitar(dados, '');
  return achados;
}

/** Verifica um artigo Markdown: campo do frontmatter pelo nome, corpo pelo número da linha no arquivo. */
export function verificarArtigo(conteudo: string): AchadoEmCampo[] {
  const linhas = conteudo.split(/\r?\n/);
  const fimFrontmatter = linhas[0] === '---' ? linhas.indexOf('---', 1) : -1;
  return linhas.flatMap((linha, i) => {
    let campo = `linha ${i + 1}`;
    let texto = linha;
    if (i <= fimFrontmatter) {
      const m = /^(\w+):\s*(.*)$/.exec(linha);
      if (!m) return [];
      [, campo, texto] = m;
      texto = texto.replace(/^(["'])(.*)\1$/, '$2');
    }
    return verificarTexto(texto).map((a) => ({ ...a, campo }));
  });
}
