#!/usr/bin/env node
// Gera o Guia de Marca e Uso em PDF e DOCX a partir das 4 demos já buildadas.
//   npm run guia-de-marca
// Saída: docs/entregaveis/guia-de-marca.pdf e .docx.
// Monograma, padrão e paleta saem do HTML de dist/<slug>/ (o que o site publica de fato);
// as imagens dos temas são docs/screenshots/<slug>-tela.png (npm run screenshots).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { DEMOS } from './demos.mjs';
import { gerarPdf, paraDocx, paraHtml } from './documentos/render.mjs';

const SAIDA = 'docs/entregaveis/guia-de-marca';
const TITULO = 'Guia de Marca e Uso';
const RODAPE = 'Guia de Marca e Uso · sites para advocacia';

const TEMAS = {
  'classico-editorial': {
    nome: 'Clássico Editorial',
    para: 'Advocacia tradicional, empresarial e criminal.',
    tipografia: 'Cormorant Garamond nos títulos e Newsreader no texto, as duas com serifa de livro.',
    carater: 'Papel creme, fios finos e uma tinta de gráfica como destaque (bordô, ouro, verde-garrafa ou azul-tinta). O hero tem três composições, escolhidas pelo nome.',
  },
  'contemporaneo-minimal': {
    nome: 'Contemporâneo Minimal',
    para: 'Advocacia consultiva e trabalhista, público mais jovem.',
    tipografia: 'Schibsted Grotesk, uma família só, com a hierarquia feita por tamanho e peso.',
    carater: 'Fundo quase branco, texto quase preto e a cor de destaque uma vez por tela, no botão principal.',
  },
  'institucional-premium': {
    nome: 'Institucional Premium',
    para: 'Escritórios com sócios e equipe.',
    tipografia: 'IBM Plex Sans, com números tabulares.',
    carater: 'Hero em azul-noite, faixa com fatos de estrutura (anos de trajetória, áreas, sócios) e quadro societário.',
  },
  'humano-proximo': {
    nome: 'Humano e Próximo',
    para: 'Família, previdenciário e atendimento a pessoas físicas.',
    tipografia: 'Fraunces nos títulos, com tamanho óptico, e Source Sans 3 no texto.',
    carater: 'Tons de terracota a ocre, retrato em arco e as etapas do atendimento desenhadas como um caminho.',
  },
};

const ESTILOS_MONOGRAMA = { entrelacado: 'entrelaçado', empilhado: 'empilhado', emoldurado: 'emoldurado' };

// ---------------------------------------------------------------------------
// Dados de cada demo, lidos do que foi publicado

const faltando = DEMOS.filter((slug) => !existsSync(join('dist', slug, 'index.html')));
if (faltando.length) {
  const build = spawnSync(process.execPath, ['scripts/build-cliente.mjs', ...faltando], { stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

function demo(slug) {
  const cliente = JSON.parse(readFileSync(join('clientes', slug, 'cliente.json'), 'utf8'));
  const html = readFileSync(join('dist', slug, 'index.html'), 'utf8');
  const fonteTema = readFileSync(join('src', 'temas', cliente.tema, 'index.ts'), 'utf8');
  const exigir = (m, o) => {
    if (!m) throw new Error(`${slug}: ${o} não encontrado`);
    return m[1];
  };
  const cor = (nome) => exigir(html.match(new RegExp(`--cor-${nome}: (#[0-9a-f]{6})`)), `--cor-${nome}`);
  const tela = join('docs', 'screenshots', `${slug}-tela.png`);
  if (!existsSync(tela)) throw new Error(`${tela} não existe; rode npm run screenshots -- ${slug}`);
  return {
    slug,
    nome: cliente.nome,
    tema: cliente.tema,
    tela,
    estilo: exigir(fonteTema.match(/monograma: '(\w+)'/), 'estilo do monograma'),
    familia: exigir(fonteTema.match(/padrao: '(\w+)'/), 'família do padrão'),
    monograma: decodeURIComponent(exigir(html.match(/rel="icon" type="image\/svg\+xml" href="data:image\/svg\+xml,([^"]+)"/), 'monograma')),
    // Nem todo site publica o padrão (o Minimal não usa; o Humano só sem retrato).
    padrao: ((m) => m && decodeURIComponent(m[1]))(html.match(/--padrao-url: url\(&quot;data:image\/svg\+xml,(.*?)&quot;\)/)),
    paleta: {
      fundo: cor('fundo'),
      superficie: cor('superficie'),
      texto: cor('texto'),
      destaque: cor('destaque'),
      primaria: cor('primaria'),
    },
  };
}

const demos = DEMOS.map(demo);

// ---------------------------------------------------------------------------
// Imagens (PNG, para servirem ao PDF e ao DOCX)

const pasta = mkdtempSync(join(tmpdir(), 'adv-guia-'));
async function png(nome, svg, largura) {
  const arquivo = join(pasta, `${nome}.png`);
  await sharp(Buffer.from(svg), { density: 300 }).resize({ width: largura }).png().toFile(arquivo);
  return arquivo;
}

/** Monograma do favicon com outra cor de traço e de fundo. */
function monograma(d, { traco, fundo, transformar = '' }) {
  return d.monograma
    .replace(/<rect([^>]*)fill="#[0-9a-f]{6}"/, `<rect$1fill="${fundo}"`)
    .replace(/<g fill="none" stroke="#[0-9a-f]{6}"/, `<g fill="none" stroke="${traco}"${transformar}`);
}

/** Quadro com o monograma centrado num campo de cor, e o campo opcionalmente distorcido. */
function quadro(d, { traco, fundo, campo, escalaX = 1, sombra = false }) {
  const interno = monograma(d, { traco, fundo }).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">', '').replace('</svg>', '');
  const filtro = sombra ? '<filter id="s"><feDropShadow dx="3" dy="4" stdDeviation="2.5" flood-opacity="0.55"/></filter>' : '';
  const largura = 100 * escalaX;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140">${filtro}<rect width="200" height="140" fill="${campo}"/>` +
    `<g transform="translate(${100 - (largura * 0.7) / 2} 35) scale(${0.7 * escalaX} 0.7)"${sombra ? ' filter="url(#s)"' : ''}>${interno}</g></svg>`
  );
}

function padrao(d, { cor, fundo, opacidade }) {
  const tile = d.padrao.replace('stroke="#000"', `stroke="${cor}"`);
  const [, w, h] = tile.match(/width="([\d.]+)" height="([\d.]+)"/);
  const conteudo = tile.replace(/^<svg[^>]*>/, '').replace('</svg>', '');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 140"><rect width="300" height="140" fill="${fundo}"/>` +
    `<defs><pattern id="p" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${conteudo}</pattern></defs>` +
    `<rect width="300" height="140" fill="url(#p)" opacity="${opacidade}"/></svg>`
  );
}

for (const d of demos) {
  const p = d.paleta;
  d.imgMonograma = await png(`${d.slug}-monograma`, quadro(d, { traco: p.fundo, fundo: p.primaria, campo: p.fundo }), 600);
  if (d.padrao) d.imgPadrao = await png(`${d.slug}-padrao`, padrao(d, { cor: p.primaria, fundo: p.fundo, opacidade: 0.35 }), 900);
}

const ref = demos.find((d) => d.padrao);
const rp = ref.paleta;
const usos = [
  { arquivo: await png('uso-certo-claro', quadro(ref, { traco: rp.fundo, fundo: rp.primaria, campo: rp.fundo }), 600), marca: 'certo', legenda: 'cores da paleta, sobre o papel do site.' },
  { arquivo: await png('uso-certo-escuro', quadro(ref, { traco: rp.primaria, fundo: rp.fundo, campo: rp.primaria }), 600), marca: 'certo', legenda: 'invertido, sobre a cor primária.' },
  { arquivo: await png('uso-certo-destaque', quadro(ref, { traco: rp.fundo, fundo: rp.destaque, campo: rp.superficie }), 600), marca: 'certo', legenda: 'na cor de destaque, com contraste suficiente.' },
  { arquivo: await png('uso-errado-distorcido', quadro(ref, { traco: rp.fundo, fundo: rp.primaria, campo: rp.fundo, escalaX: 1.7 }), 600), marca: 'errado', legenda: 'esticar ou achatar.' },
  { arquivo: await png('uso-errado-cor', quadro(ref, { traco: '#ffffff', fundo: '#e3007a', campo: rp.fundo }), 600), marca: 'errado', legenda: 'cores fora da paleta.' },
  { arquivo: await png('uso-errado-contraste', quadro(ref, { traco: rp.fundo, fundo: rp.superficie, campo: rp.fundo }), 600), marca: 'errado', legenda: 'traço sem contraste com o fundo.' },
  { arquivo: await png('uso-errado-sombra', quadro(ref, { traco: rp.fundo, fundo: rp.primaria, campo: rp.fundo, sombra: true }), 600), marca: 'errado', legenda: 'sombra, brilho ou outros efeitos.' },
  { arquivo: await png('uso-errado-padrao', padrao(ref, { cor: rp.primaria, fundo: rp.fundo, opacidade: 1 }), 600), marca: 'errado', legenda: 'padrão com força total, competindo com o texto.' },
  { arquivo: await png('uso-certo-padrao', padrao(ref, { cor: rp.primaria, fundo: rp.fundo, opacidade: 0.12 }), 600), marca: 'certo', legenda: 'padrão quase invisível, como textura.' },
];

// ---------------------------------------------------------------------------
// Conteúdo

const blocos = [
  {
    tipo: 'capa',
    titulo: TITULO,
    subtitulo: 'Como o seu site é feito, o que é só seu e como usar a sua marca com segurança.',
    linhas: ['Temas · Assinatura visual · Usos corretos · Publicidade (OAB) · Privacidade (LGPD)'],
  },

  { tipo: 'h1', texto: 'Como o seu site é feito' },
  { tipo: 'p', texto: 'Cada site parte de uma base comum, testada em acessibilidade, velocidade e conformidade com as regras de publicidade da OAB. Sobre essa base entram três camadas que são suas:' },
  {
    tipo: 'lista',
    itens: [
      '**Conteúdo:** apresentação, áreas de atuação, formação, equipe, perguntas frequentes e contato, a partir do briefing que você preencheu.',
      '**Tema:** um de quatro desenhos de página, com tipografia, composição e ritmo próprios.',
      '**Assinatura visual:** monograma, padrão gráfico e paleta de cores, calculados a partir do seu nome. Dois clientes com o mesmo tema não ficam iguais.',
    ],
  },
  { tipo: 'p', texto: 'O site é estático: não há banco de dados nem painel exposto na internet, o que reduz a superfície de ataque e mantém o carregamento rápido. Alterações de texto, foto ou seção são feitas pela equipe e publicadas em minutos.' },

  { tipo: 'h2', texto: 'O que todo site tem' },
  {
    tipo: 'lista',
    itens: [
      'Nome e número de inscrição na OAB com a UF, no rodapé de todas as páginas.',
      'Contato por WhatsApp, e-mail e telefone; formulário opcional, com consentimento.',
      'Política de privacidade própria, com os seus dados como controlador.',
      'Leitura adequada em celular, navegação completa pelo teclado e contraste de cores no nível AA das diretrizes de acessibilidade (WCAG).',
      'Endereço com mapa que só carrega quando o visitante pede.',
    ],
  },
  { tipo: 'quebra' },

  { tipo: 'h1', texto: 'Os quatro temas' },
  { tipo: 'p', texto: 'O tema define a forma da página; o conteúdo é o mesmo em qualquer um deles. Trocar de tema é uma alteração simples, e a paleta se recalcula a partir do seu nome dentro da faixa de cores do tema novo.' },
  ...demos.flatMap((d, i) => {
    const t = TEMAS[d.tema];
    return [
      { tipo: 'h2', texto: t.nome },
      { tipo: 'p', texto: `**Indicado para:** ${t.para}` },
      { tipo: 'p', texto: `**Tipografia:** ${t.tipografia} ${t.carater}` },
      { tipo: 'imagem', arquivo: d.tela, legenda: `Demonstração com cliente fictício (${d.nome}): primeira tela em computador.` },
      ...(i % 2 === 1 && i < demos.length - 1 ? [{ tipo: 'quebra' }] : []),
    ];
  }),
  { tipo: 'quebra' },

  { tipo: 'h1', texto: 'Assinatura visual' },
  { tipo: 'p', texto: 'A assinatura é o que torna o site reconhecível como seu. Ela não é escolhida num catálogo: é calculada a partir do seu nome, sempre com o mesmo resultado. O mesmo nome gera a mesma assinatura; nomes diferentes geram assinaturas diferentes.' },

  { tipo: 'h2', texto: 'Monograma' },
  { tipo: 'p', texto: 'As iniciais do seu nome desenhadas em traço contínuo, num de três estilos (entrelaçado, empilhado ou emoldurado), conforme o tema. Aparece no cabeçalho, no ícone da aba do navegador, na imagem de compartilhamento em redes e, nos temas que pedem, desenhando-se na abertura da página.' },
  { tipo: 'h2', texto: 'Padrão gráfico' },
  { tipo: 'p', texto: 'Um ladrilho de linhas (filetes, grade, losangos ou ondas) com espaçamento, ângulo e espessura derivados do nome. No site, ele aparece com cerca de 6% de opacidade: é textura, não ilustração. Nas imagens deste guia, ele foi reforçado para ficar visível.' },
  { tipo: 'p', texto: 'O padrão aparece na abertura do Clássico Editorial e do Institucional Premium. No Humano e Próximo, ele fica atrás do monograma quando não há retrato. O Contemporâneo Minimal não usa padrão: a página é só tipografia e cor.' },
  { tipo: 'h2', texto: 'Paleta' },
  { tipo: 'p', texto: 'Cada tema define uma faixa de cores possíveis, e o nome escolhe o tom exato dentro dela. Toda combinação de texto e fundo é conferida e, se preciso, ajustada até atingir o contraste mínimo de leitura (4,5:1 para texto). Se você já tem cores de marca, elas podem substituir a primária e o destaque, passando pela mesma conferência.' },
  {
    tipo: 'tabela',
    colunas: ['Cor', 'Onde aparece'],
    larguras: [0.25, 0.75],
    linhas: [
      ['Fundo', 'Papel da página.'],
      ['Superfície', 'Cartões e faixas que se destacam do fundo.'],
      ['Texto', 'Todo o texto corrido.'],
      ['Destaque', 'Botões, links e pequenos detalhes. Nunca em parágrafos inteiros.'],
      ['Primária', 'Faixas de cor, rodapé e o fundo do monograma.'],
    ],
  },
  { tipo: 'quebra' },

  { tipo: 'h1', texto: 'A assinatura nas quatro demonstrações' },
  { tipo: 'p', texto: 'Quatro clientes fictícios, um por tema, para mostrar como nome e tema se combinam.' },
  ...demos.flatMap((d) => [
    { tipo: 'h2', texto: `${d.nome} · ${TEMAS[d.tema].nome}` },
    {
      tipo: 'galeria',
      colunas: 2,
      itens: [
        { arquivo: d.imgMonograma, legenda: `Monograma, estilo ${ESTILOS_MONOGRAMA[d.estilo] ?? d.estilo}.` },
        ...(d.imgPadrao ? [{ arquivo: d.imgPadrao, legenda: `Padrão, família ${d.familia} (reforçado para leitura).` }] : []),
      ],
    },
    ...(d.imgPadrao
      ? []
      : [{ tipo: 'p', suave: true, texto: d.tema === 'humano-proximo' ? 'Esta demonstração tem retrato, então o padrão não aparece.' : 'Este tema não usa padrão gráfico.' }]),
    {
      tipo: 'paleta',
      cores: [
        { nome: 'Fundo', hex: d.paleta.fundo },
        { nome: 'Superfície', hex: d.paleta.superficie },
        { nome: 'Texto', hex: d.paleta.texto },
        { nome: 'Destaque', hex: d.paleta.destaque },
        { nome: 'Primária', hex: d.paleta.primaria },
      ],
    },
  ]),
  { tipo: 'quebra' },

  { tipo: 'h1', texto: 'Usos corretos e incorretos' },
  { tipo: 'p', texto: 'A assinatura pode acompanhar você fora do site: cartão de visita, papel timbrado, assinatura de e-mail, perfil em redes. Para isso, peça os arquivos à equipe (SVG para impressão e PNG para telas) em vez de recortar do site.' },
  { tipo: 'galeria', colunas: 3, itens: usos },
  { tipo: 'h2', texto: 'Regras práticas' },
  {
    tipo: 'lista',
    itens: [
      'Mantenha a proporção do monograma; para mudar o tamanho, redimensione pelos cantos.',
      'Deixe ao redor do monograma um espaço livre de pelo menos um quarto da sua largura.',
      'Use só as cores da sua paleta, ou branco e preto quando a impressão exigir uma cor.',
      'Não aplique sombra, brilho, contorno, gradiente ou textura sobre o monograma.',
      'O padrão gráfico é textura de fundo: nunca atrás de texto longo, nunca com força total.',
      'Não combine o monograma com o brasão ou símbolos da OAB: o uso da marca da Ordem é vedado na publicidade.',
      'Nome e número da OAB acompanham a assinatura em materiais de divulgação.',
    ],
  },
  { tipo: 'quebra' },

  { tipo: 'h1', texto: 'Publicidade na advocacia (OAB)' },
  { tipo: 'p', texto: 'O Provimento 205/2021 do Conselho Federal da OAB e o Código de Ética e Disciplina permitem a publicidade da advocacia desde que ela seja informativa, discreta e sóbria. O site foi construído para isso, e todo texto passa por uma verificação automática antes de ser publicado. Na prática, o site responde a três perguntas do visitante: quem é você, em que atua e como falar com você.' },
  { tipo: 'h2', texto: 'O que o site sempre mostra' },
  {
    tipo: 'lista',
    itens: [
      'Seu nome e o número de inscrição na OAB com a UF; para sociedades, a razão social e a OAB de cada advogado citado.',
      'Formação e títulos verdadeiros, que possam ser comprovados se a OAB pedir.',
      '"Especialista" só com título certificado; sem ele, o site usa "atuação em".',
    ],
  },
  { tipo: 'h2', texto: 'O que o site não pode ter' },
  {
    tipo: 'lista',
    itens: [
      'Promessa ou insinuação de resultado ("garantimos", "causa ganha", "alta taxa de êxito").',
      'Preço, desconto, parcelamento ou "consulta gratuita" como chamariz.',
      'Superlativos e comparações ("o melhor", "referência em", "diferente de outros escritórios").',
      'Nomes ou logotipos de clientes, casos concretos e números de resultado ("+500 clientes", "R$ 10 milhões recuperados").',
      'Apelos de urgência ou de incentivo ao processo ("não perca", "ligue já", "você pode ter dinheiro a receber").',
      'Prêmios pagos, fotos de ostentação, brasão da OAB ou cargo público usado como argumento.',
    ],
  },
  { tipo: 'h2', texto: 'Pode e não pode' },
  {
    tipo: 'tabela',
    colunas: ['Não pode', 'Pode'],
    larguras: [0.5, 0.5],
    linhas: [
      ['"O melhor escritório de direito trabalhista de Campinas."', '"Escritório de advocacia trabalhista em Campinas."'],
      ['"Primeira consulta gratuita!"', '"Atendimento presencial e on-line, com hora marcada."'],
      ['"Garantimos a revisão da sua aposentadoria."', '"Orientação sobre revisão de aposentadoria e pedidos ao INSS."'],
      ['"Mais de 2.000 causas ganhas."', '"Advogada desde 2009, inscrita na OAB/MG."'],
      ['"Não perca seus direitos: fale agora com um advogado!"', '"Para agendar uma conversa, escreva pelo formulário ou pelo WhatsApp."'],
    ],
  },
  { tipo: 'p', texto: '**Depoimentos de clientes** ficam desligados. Se você quiser publicá-los, cada um precisa de autorização registrada do autor e não pode mencionar resultado, valor ou caso. Fale com a equipe antes.' },
  { tipo: 'p', suave: true, texto: 'Este resumo não substitui o texto oficial das normas nem a orientação da seccional da OAB. Na dúvida, a equipe adota a opção mais sóbria.' },
  { tipo: 'quebra' },

  { tipo: 'h1', texto: 'Privacidade dos visitantes (LGPD)' },
  { tipo: 'p', texto: 'O site trata o mínimo de dados pessoais e não carrega nenhum serviço de terceiros antes que o visitante concorde. Em termos da Lei Geral de Proteção de Dados, você (ou o seu escritório) é o **controlador**: decide para que os dados servem e responde por eles.' },
  { tipo: 'h2', texto: 'Como o site funciona' },
  {
    tipo: 'lista',
    itens: [
      '**Sem rastreamento:** não há cookies de publicidade nem ferramentas de análise de comportamento.',
      '**Mapa sob demanda:** o mapa do Google só carrega depois que o visitante clica para vê-lo ou aceita o aviso de privacidade.',
      '**Formulário com consentimento:** quem envia uma mensagem marca que leu a política de privacidade. A mensagem chega ao seu e-mail pelo serviço Web3Forms e não fica guardada no site.',
      '**Política de privacidade:** cada site tem a sua, com finalidades, base legal, serviços acionados, prazo de guarda e os direitos do titular.',
    ],
  },
  { tipo: 'h2', texto: 'O que cabe a você' },
  {
    tipo: 'lista',
    itens: [
      'Responder pedidos de titulares (acesso, correção, exclusão) pelo e-mail informado no site, que é o canal do encarregado.',
      'Guardar as mensagens recebidas só pelo tempo necessário ao atendimento e às obrigações profissionais.',
      'Avisar a equipe se passar a usar outra ferramenta no site (agenda, chat, análise de visitas): a política e o aviso precisam ser atualizados antes.',
      'Manter o sigilo profissional também nas conversas iniciadas pelo site e pelo WhatsApp.',
    ],
  },
  { tipo: 'p', suave: true, texto: 'Este guia descreve o funcionamento técnico do site e não é parecer jurídico sobre a sua adequação à LGPD.' },
];

// ---------------------------------------------------------------------------

mkdirSync('docs/entregaveis', { recursive: true });
const html = paraHtml(blocos, { titulo: TITULO });
await gerarPdf(html, `${SAIDA}.pdf`, { rodape: RODAPE });
writeFileSync(`${SAIDA}.docx`, await paraDocx(blocos, { titulo: TITULO, rodape: RODAPE }));
console.log(`Gerados ${SAIDA}.pdf e ${SAIDA}.docx.`);
