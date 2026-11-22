#!/usr/bin/env node
// Gera o modelo editável de proposta comercial, no mesmo visual do Guia de Marca.
//   npm run proposta
// Saída: docs/entregaveis/proposta-comercial.docx. Campos entre colchetes, com fundo amarelo, são preenchidos a cada proposta.
import { mkdirSync, writeFileSync } from 'node:fs';
import { paraDocx } from './documentos/render.mjs';

const SAIDA = 'docs/entregaveis/proposta-comercial.docx';
const TITULO = 'Proposta comercial';
const RODAPE = 'Proposta comercial · site profissional para advocacia';

const blocos = [
  {
    tipo: 'capa',
    titulo: TITULO,
    subtitulo: 'Site profissional para advocacia, em conformidade com o Provimento 205/2021 da OAB e com a LGPD.',
    linhas: [
      'Para: [[nome do advogado, advogada ou sociedade]] · OAB/[[UF]] [[número]]',
      'Proposta nº [[número]] · emitida em [[data]] · válida por [[30]] dias',
      'Responsável: [[seu nome]] · [[e-mail]] · [[telefone]]',
    ],
  },

  { tipo: 'h1', texto: '1. Objetivo' },
  { tipo: 'p', texto: 'Criar e manter o site de [[nome do cliente]], com apresentação profissional, áreas de atuação, formas de contato e endereço, em linguagem informativa e sóbria, como exige a publicidade da advocacia.' },
  { tipo: 'p', texto: 'O site é estático: não tem banco de dados nem painel exposto na internet. Carrega rápido em celular, é acessível (nível AA das diretrizes WCAG) e não aciona serviços de terceiros antes do consentimento do visitante.' },

  { tipo: 'h1', texto: '2. Escopo' },
  { tipo: 'h2', texto: 'Incluído' },
  {
    tipo: 'lista',
    itens: [
      'Escolha de um dos quatro temas apresentados no Guia de Marca e Uso, com assinatura visual própria (monograma, padrão gráfico e paleta derivados do nome).',
      'Montagem do conteúdo a partir da planilha de briefing: apresentação, áreas de atuação, formação, trajetória, etapas do atendimento, forma de trabalho, perguntas frequentes, endereço e contato.',
      'Revisão de todo o texto contra o Provimento 205/2021 e o Código de Ética e Disciplina da OAB, com verificação automática antes de cada publicação.',
      'Política de privacidade e aviso de consentimento, quando o site usar serviço de terceiros (como o mapa).',
      'Formulário de contato com consentimento, entregue no e-mail do cliente pelo serviço Web3Forms, além de WhatsApp, e-mail e telefone.',
      'Otimização para buscadores: título e descrição de cada página, dados estruturados do escritório, mapa do site e imagem de compartilhamento em redes.',
      'Publicação no Cloudflare Pages com HTTPS e configuração do domínio próprio.',
      'Até [[2]] rodadas de revisão antes da publicação.',
    ],
  },
  { tipo: 'h2', texto: 'Não incluído' },
  {
    tipo: 'lista',
    itens: [
      'Registro e renovação do domínio (pagos diretamente pelo cliente ao Registro.br ou a outro registrador).',
      'Sessão de fotos profissional e tratamento de imagens.',
      'Redação de artigos além dos previstos no pacote contratado.',
      'E-mail corporativo, gestão de redes sociais e anúncios pagos.',
      'Consultoria jurídica sobre publicidade ou proteção de dados: a revisão feita aqui é técnica e não substitui a orientação da seccional da OAB nem parecer jurídico.',
    ],
  },

  { tipo: 'h1', texto: '3. Etapas e prazos' },
  { tipo: 'p', texto: 'Os prazos contam em dias úteis a partir do recebimento da planilha de briefing completa e das fotos.' },
  {
    tipo: 'tabela',
    colunas: ['Etapa', 'O que acontece', 'Responsável', 'Prazo'],
    larguras: [0.2, 0.5, 0.15, 0.15],
    linhas: [
      ['1. Briefing', 'O cliente preenche a planilha de briefing, confirma o checklist OAB e envia as fotos.', 'Cliente', '[[5]] dias'],
      ['2. Primeira versão', 'Montagem do site no tema escolhido e envio de um endereço de visualização.', 'Contratado', '[[5]] dias'],
      ['3. Revisão', 'Ajustes de texto, foto e ordem das seções, em até [[2]] rodadas.', 'Ambos', '[[5]] dias'],
      ['4. Publicação', 'Publicação no endereço definitivo, domínio próprio e HTTPS.', 'Contratado', '[[2]] dias'],
      ['**Total estimado**', '', '', '[[17]] dias'],
    ],
  },
  { tipo: 'p', suave: true, texto: 'Atrasos no envio de informações ou nas aprovações do cliente estendem os prazos na mesma medida.' },

  { tipo: 'h1', texto: '4. Pacotes' },
  {
    tipo: 'tabela',
    colunas: ['', 'Essencial', 'Profissional', 'Escritório'],
    larguras: [0.34, 0.22, 0.22, 0.22],
    linhas: [
      ['Indicado para', 'Advogado ou advogada autônomos', 'Atuação com conteúdo próprio', 'Sociedade com sócios e equipe'],
      ['Tema e assinatura visual', 'Sim', 'Sim', 'Sim'],
      ['Áreas, sobre, contato e endereço', 'Sim', 'Sim', 'Sim'],
      ['Etapas, forma de trabalho e perguntas frequentes', 'Sim', 'Sim', 'Sim'],
      ['Formulário de contato', 'Não', 'Sim', 'Sim'],
      ['Artigos publicados na implantação', 'Não', 'Até [[3]]', 'Até [[5]]'],
      ['Seção de equipe e quadro de sócios', 'Não', 'Não', 'Sim'],
      ['Alterações mensais incluídas', '[[1]]', '[[3]]', '[[5]]'],
      ['**Implantação (pagamento único)**', 'R$ [[1.800]]', 'R$ [[3.200]]', 'R$ [[5.400]]'],
      ['**Manutenção mensal**', 'R$ [[99]]', 'R$ [[169]]', 'R$ [[289]]'],
    ],
  },
  { tipo: 'p', texto: 'Pacote escolhido: [[Essencial, Profissional ou Escritório]].' },
  { tipo: 'p', texto: 'Itens avulsos: artigo adicional, R$ [[180]] por artigo; alteração além da franquia mensal, R$ [[90]] por pedido; troca de tema, R$ [[900]].' },

  { tipo: 'h2', texto: 'Opcional: tema exclusivo' },
  { tipo: 'p', texto: 'Em vez de um dos quatro temas do Guia de Marca, um tema desenhado só para o contratante, que nenhum outro cliente pode usar. Soma-se a qualquer pacote.' },
  {
    tipo: 'lista',
    itens: [
      'Até [[2]] rodadas de direção visual antes da montagem: tipografia, faixa de cores, composição e referências, apresentadas em pranchas para aprovação.',
      'Seções com composição própria, não só troca de cor e fonte: no mínimo [[2]] além da abertura.',
      'Abertura da página (hero) com um momento visual próprio, que respeita a preferência do visitante por menos movimento.',
      'Auditoria de acessibilidade no nível AA das diretrizes WCAG e de desempenho pelo Lighthouse, com nota mínima de 95 nas quatro categorias, antes da publicação.',
    ],
  },
  {
    tipo: 'tabela',
    colunas: ['Item', 'Prazo adicional', 'Valor'],
    larguras: [0.4, 0.3, 0.3],
    linhas: [
      ['Tema exclusivo (pagamento único, além da implantação do pacote)', '[[15]] dias úteis', 'R$ [[6.500]]'],
      ['Manutenção do tema exclusivo (soma-se à mensalidade)', '', 'R$ [[60]] por mês'],
    ],
  },
  { tipo: 'p', texto: 'Tema exclusivo contratado: [[Sim ou Não]].' },

  { tipo: 'h1', texto: '5. Investimento e pagamento' },
  {
    tipo: 'tabela',
    colunas: ['Item', 'Valor', 'Condição'],
    larguras: [0.4, 0.2, 0.4],
    linhas: [
      ['Implantação', 'R$ [[valor do pacote]]', '[[50% no aceite e 50% na publicação]]'],
      ['Manutenção mensal', 'R$ [[valor do pacote]]', 'A partir do mês seguinte à publicação, todo dia [[10]]'],
      ['Forma de pagamento', '', '[[Pix ou boleto]]'],
    ],
  },
  { tipo: 'p', texto: 'O valor mensal é reajustado a cada 12 meses pelo [[IPCA]]. Pagamento em atraso tem multa de [[2]]% e juros de [[1]]% ao mês; após [[30]] dias de atraso, as alterações ficam suspensas e o site continua no ar.' },

  { tipo: 'h1', texto: '6. Manutenção e suporte' },
  {
    tipo: 'lista',
    itens: [
      'Hospedagem do site, certificado HTTPS e acompanhamento de disponibilidade.',
      'Atualizações de segurança e de dependências da base do site.',
      'Alterações de conteúdo dentro da franquia do pacote (texto, foto, área, pergunta frequente, artigo enviado pronto).',
      'Pedidos por [[e-mail ou WhatsApp]], respondidos em até [[2]] dias úteis e publicados em até [[5]] dias úteis.',
      'Verificação OAB de todo texto novo antes de publicar.',
    ],
  },

  { tipo: 'h1', texto: '7. Conformidade OAB e LGPD' },
  { tipo: 'h2', texto: 'Publicidade (OAB)' },
  {
    tipo: 'lista',
    numerada: true,
    itens: [
      'O site segue o Provimento 205/2021 e os arts. 39 a 47 do Código de Ética e Disciplina: tom informativo, nome e inscrição na OAB visíveis, sem promessa de resultado, preço como chamariz, superlativos, comparação com colegas, menção a clientes ou casos concretos.',
      'O contratado não publica texto que viole essas regras, ainda que solicitado, e indica a alternativa sóbria.',
      'Depoimentos de clientes só são publicados com autorização registrada de cada autor, fornecida pelo contratante, e sem menção a resultado, valor ou caso.',
      'A veracidade de títulos, cargos, formação e demais informações é de responsabilidade do contratante, que deve poder comprová-las se a OAB pedir.',
    ],
  },
  { tipo: 'h2', texto: 'Proteção de dados (LGPD)' },
  {
    tipo: 'lista',
    numerada: true,
    itens: [
      'O contratante é o controlador dos dados pessoais tratados pelo site. O contratado atua como operador, apenas para manter o site no ar, e não acessa as mensagens enviadas pelo formulário.',
      'O site não usa cookies de publicidade nem ferramentas de análise de comportamento. Serviços de terceiros (como o mapa) só carregam após o consentimento do visitante.',
      'A política de privacidade é mantida coerente com o que o site faz. Qualquer serviço novo depende de atualização prévia da política e do aviso.',
      'O contratante responde aos pedidos de titulares pelo canal informado na política e guarda as mensagens recebidas apenas pelo tempo necessário.',
      'Incidentes de segurança que envolvam o site são comunicados ao contratante em até [[2]] dias úteis da ciência.',
    ],
  },

  { tipo: 'h1', texto: '8. Responsabilidades' },
  {
    tipo: 'tabela',
    colunas: ['Contratante', 'Contratado'],
    larguras: [0.5, 0.5],
    linhas: [
      ['Fornecer informações verdadeiras, completas e dentro dos prazos.', 'Executar as etapas nos prazos acordados.'],
      ['Garantir os direitos de uso das fotos e textos enviados.', 'Revisar todo texto contra as regras da OAB antes de publicar.'],
      ['Registrar e manter o domínio em seu nome.', 'Manter o site no ar, seguro e atualizado durante a manutenção.'],
      ['Aprovar a versão final antes da publicação.', 'Manter sigilo sobre as informações do contratante.'],
      ['Responder pelo conteúdo jurídico e pela atuação profissional.', 'Avisar sobre mudanças de serviço que afetem a política de privacidade.'],
    ],
  },

  { tipo: 'h1', texto: '9. Propriedade e encerramento' },
  {
    tipo: 'lista',
    itens: [
      'Textos, fotos, nome e domínio são do contratante.',
      'A base técnica do site é do contratado e é licenciada ao contratante enquanto durar a manutenção.',
      'Tema exclusivo, quando contratado: o desenho visual criado para o contratante (composição das seções, abertura, combinação de tipografia e cores e elementos gráficos) é de uso exclusivo dele e não é oferecido nem reaproveitado para outro cliente, mesmo após o encerramento. O código que implementa o tema segue a regra da base técnica, e melhorias genéricas da base feitas durante o trabalho (correções, acessibilidade, desempenho) podem servir a todos os sites. As fontes usadas são de licença aberta e continuam livres para qualquer uso.',
      'A manutenção pode ser encerrada por qualquer das partes com [[30]] dias de aviso. No encerramento, o contratante recebe os arquivos do site publicado e o conteúdo em formato aberto, e o contratado apoia a transferência do domínio.',
    ],
  },

  { tipo: 'h1', texto: '10. Aceite' },
  { tipo: 'p', texto: 'Ao assinar, as partes concordam com o escopo, os prazos e as condições desta proposta, que passa a valer como contrato de prestação de serviços.' },
  {
    tipo: 'tabela',
    colunas: ['Contratante', 'Contratado'],
    larguras: [0.5, 0.5],
    linhas: [
      ['Nome: [[nome]]', 'Nome: [[nome]]'],
      ['CPF ou CNPJ: [[documento]]', 'CPF ou CNPJ: [[documento]]'],
      ['Local e data: [[cidade]], [[data]]', 'Local e data: [[cidade]], [[data]]'],
      ['Assinatura:', 'Assinatura:'],
    ],
  },
];

mkdirSync('docs/entregaveis', { recursive: true });
writeFileSync(SAIDA, await paraDocx(blocos, { titulo: TITULO, rodape: RODAPE }));
console.log(`Gerado ${SAIDA}.`);
