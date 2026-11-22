// Renderiza um documento descrito em blocos para HTML (e daí PDF, pelo Chromium do Playwright) e para DOCX.
// Usado pelos entregáveis em docs/entregaveis/ (guia de marca, proposta comercial): o mesmo conteúdo sai nos dois formatos.
//
// Blocos:
//   { tipo: 'capa', titulo, subtitulo, linhas?: string[] }
//   { tipo: 'h1' | 'h2', texto }
//   { tipo: 'p', texto, suave?: boolean }          texto aceita **negrito** e [[campo a preencher]]
//   { tipo: 'lista', itens: string[], numerada?: boolean }
//   { tipo: 'tabela', colunas: string[], linhas: string[][], larguras?: number[] }  larguras em frações
//   { tipo: 'imagem', arquivo, largura?: number, legenda? }                          largura em fração do texto
//   { tipo: 'galeria', itens: { arquivo, legenda, marca?: 'certo' | 'errado' }[], colunas?: number }
//   { tipo: 'paleta', cores: { nome, hex }[] }
//   { tipo: 'quebra' }
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  LevelFormat,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import sharp from 'sharp';

export const ESTILO = {
  tinta: '1b1a1f',
  suave: '5f5d63',
  destaque: '7a5520',
  certo: '2f6b3a',
  errado: 'a1302b',
  fio: 'd9d3c7',
  fundoCabecalho: 'f1ece2',
  /** Preenchimento dos campos a completar. */
  campo: 'fff2b3',
};

// ---------------------------------------------------------------------------
// Texto em linha: **negrito** e [[campo a preencher]]

function trechos(texto) {
  return texto
    .split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/)
    .filter(Boolean)
    .map((t) =>
      t.startsWith('**') ? { texto: t.slice(2, -2), negrito: true }
      : t.startsWith('[[') ? { texto: `[${t.slice(2, -2)}]`, campo: true }
      : { texto: t },
    );
}

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function htmlEmLinha(texto) {
  return trechos(texto)
    .map((t) => (t.negrito ? `<strong>${escapar(t.texto)}</strong>` : t.campo ? `<mark>${escapar(t.texto)}</mark>` : escapar(t.texto)))
    .join('');
}

// ---------------------------------------------------------------------------
// HTML / PDF

const fonte = (pacote, arquivo) => pathToFileURL(`node_modules/@fontsource-variable/${pacote}/files/${arquivo}`).href;

const CSS = `
@font-face { font-family: 'Newsreader'; src: url('${fonte('newsreader', 'newsreader-latin-opsz-normal.woff2')}') format('woff2'); font-weight: 200 800; }
@font-face { font-family: 'Source Sans 3'; src: url('${fonte('source-sans-3', 'source-sans-3-latin-wght-normal.woff2')}') format('woff2'); font-weight: 200 900; }
@page { size: A4; margin: 20mm 20mm 22mm; }
* { box-sizing: border-box; }
body { margin: 0; font: 10.5pt/1.55 'Source Sans 3', Arial, sans-serif; color: #${ESTILO.tinta}; }
h1, h2, .capa h1 { font-family: 'Newsreader', Georgia, serif; font-weight: 500; color: #${ESTILO.tinta}; break-after: avoid; }
h1 { font-size: 22pt; line-height: 1.15; margin: 0 0 6mm; padding-bottom: 3mm; border-bottom: 0.6pt solid #${ESTILO.fio}; }
h2 { font-size: 14pt; margin: 7mm 0 2mm; color: #${ESTILO.destaque}; }
p { margin: 0 0 3mm; } p.suave { color: #${ESTILO.suave}; font-size: 9.5pt; }
ul, ol { margin: 0 0 3mm; padding-left: 5mm; } li { margin-bottom: 1.2mm; }
mark { background: #${ESTILO.campo}; padding: 0 1mm; }
table { width: 100%; border-collapse: collapse; margin: 2mm 0 5mm; font-size: 9.5pt; break-inside: auto; }
tr { break-inside: avoid; }
th { text-align: left; background: #${ESTILO.fundoCabecalho}; font-weight: 600; }
th, td { padding: 2mm 2.5mm; border-bottom: 0.6pt solid #${ESTILO.fio}; vertical-align: top; }
figure { margin: 2mm 0 5mm; break-inside: avoid; }
figure img { display: block; max-width: 100%; border: 0.6pt solid #${ESTILO.fio}; }
figcaption { font-size: 9pt; color: #${ESTILO.suave}; margin-top: 1.5mm; }
.galeria { display: grid; gap: 4mm; margin: 2mm 0 5mm; }
.galeria figure { margin: 0; }
.galeria img { width: 100%; }
.marca { font-weight: 700; } .marca.certo { color: #${ESTILO.certo}; } .marca.errado { color: #${ESTILO.errado}; }
.paleta { display: flex; gap: 3mm; margin: 2mm 0 5mm; break-inside: avoid; }
.paleta div { flex: 1; font-size: 8.5pt; color: #${ESTILO.suave}; }
.paleta span { display: block; height: 14mm; border: 0.6pt solid #${ESTILO.fio}; margin-bottom: 1.5mm; }
.quebra { break-after: page; }
.capa { height: 250mm; display: flex; flex-direction: column; justify-content: flex-end; padding-bottom: 20mm; border-left: 3pt solid #${ESTILO.destaque}; padding-left: 10mm; break-after: page; }
.capa h1 { font-size: 34pt; border: 0; margin: 0 0 4mm; padding: 0; }
.capa .subtitulo { font-size: 13pt; color: #${ESTILO.suave}; margin-bottom: 12mm; }
.capa p { margin: 0 0 1mm; color: #${ESTILO.suave}; }
`;

export function paraHtml(blocos, { titulo }) {
  const corpo = blocos
    .map((b) => {
      switch (b.tipo) {
        case 'capa':
          return `<section class="capa"><h1>${escapar(b.titulo)}</h1><div class="subtitulo">${escapar(b.subtitulo)}</div>${(b.linhas ?? []).map((l) => `<p>${htmlEmLinha(l)}</p>`).join('')}</section>`;
        case 'h1':
        case 'h2':
          return `<${b.tipo}>${escapar(b.texto)}</${b.tipo}>`;
        case 'p':
          return `<p${b.suave ? ' class="suave"' : ''}>${htmlEmLinha(b.texto)}</p>`;
        case 'lista': {
          const tag = b.numerada ? 'ol' : 'ul';
          return `<${tag}>${b.itens.map((i) => `<li>${htmlEmLinha(i)}</li>`).join('')}</${tag}>`;
        }
        case 'tabela': {
          const col = b.larguras ? `<colgroup>${b.larguras.map((l) => `<col style="width:${l * 100}%">`).join('')}</colgroup>` : '';
          return `<table>${col}<thead><tr>${b.colunas.map((c) => `<th>${escapar(c)}</th>`).join('')}</tr></thead><tbody>${b.linhas
            .map((l) => `<tr>${l.map((c) => `<td>${htmlEmLinha(c)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table>`;
        }
        case 'imagem':
          return `<figure><img src="${pathToFileURL(b.arquivo).href}" style="width:${(b.largura ?? 1) * 100}%" alt="">${b.legenda ? `<figcaption>${htmlEmLinha(b.legenda)}</figcaption>` : ''}</figure>`;
        case 'galeria':
          return `<div class="galeria" style="grid-template-columns:repeat(${b.colunas ?? 3},1fr)">${b.itens
            .map(
              (i) =>
                `<figure><img src="${pathToFileURL(i.arquivo).href}" alt=""><figcaption>${i.marca ? `<span class="marca ${i.marca}">${i.marca === 'certo' ? 'Certo' : 'Evite'}:</span> ` : ''}${htmlEmLinha(i.legenda)}</figcaption></figure>`,
            )
            .join('')}</div>`;
        case 'paleta':
          return `<div class="paleta">${b.cores.map((c) => `<div><span style="background:${c.hex}"></span>${escapar(c.nome)}<br>${c.hex}</div>`).join('')}</div>`;
        case 'quebra':
          return '<div class="quebra"></div>';
        default:
          throw new Error(`bloco desconhecido: ${b.tipo}`);
      }
    })
    .join('\n');
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${CSS}</style></head><body>${corpo}</body></html>`;
}

/** Gera o PDF com o Chromium do Playwright (o mesmo dos screenshots). */
export async function gerarPdf(html, saida, { rodape }) {
  const { chromium } = await import('playwright');
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    // file:// para as fontes e imagens locais.
    const { writeFileSync, mkdtempSync } = await import('node:fs');
    const { join } = await import('node:path');
    const { tmpdir } = await import('node:os');
    const temp = join(mkdtempSync(join(tmpdir(), 'adv-doc-')), 'doc.html');
    writeFileSync(temp, html);
    await pagina.goto(pathToFileURL(temp).href, { waitUntil: 'load' });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.pdf({
      path: saida,
      format: 'A4',
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;font:7.5pt Arial,sans-serif;color:#${ESTILO.suave};padding:0 20mm;display:flex;justify-content:space-between"><span>${escapar(rodape)}</span><span class="pageNumber"></span></div>`,
    });
  } finally {
    await navegador.close();
  }
}

// ---------------------------------------------------------------------------
// DOCX

const DXA_POR_MM = 56.7;
const LARGURA_TEXTO = Math.round(170 * DXA_POR_MM); // A4 com margens de 20 mm
const PX_TEXTO = 640; // largura útil em pixels a 96 dpi (~170 mm)
const FONTE_TEXTO = 'Arial';
const FONTE_TITULO = 'Georgia';

function runs(texto, extra = {}) {
  return trechos(texto).map(
    (t) =>
      new TextRun({
        text: t.texto,
        bold: t.negrito || extra.bold,
        color: extra.color,
        size: extra.size,
        ...(t.campo ? { shading: { type: ShadingType.CLEAR, color: 'auto', fill: ESTILO.campo } } : {}),
      }),
  );
}

async function imagem(arquivo, larguraPx) {
  const dados = readFileSync(arquivo);
  const { width, height } = await sharp(dados).metadata();
  return new ImageRun({ type: 'png', data: dados, transformation: { width: larguraPx, height: Math.round((height / width) * larguraPx) } });
}

const semBorda = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const fio = { style: BorderStyle.SINGLE, size: 4, color: ESTILO.fio };

function celula(filhos, largura, { cabecalho = false, fundo } = {}) {
  return new TableCell({
    width: { size: largura, type: WidthType.DXA },
    margins: { top: 90, bottom: 90, left: 120, right: 120 },
    verticalAlign: VerticalAlign.TOP,
    borders: { top: semBorda, left: semBorda, right: semBorda, bottom: fio },
    shading: cabecalho || fundo ? { type: ShadingType.CLEAR, color: 'auto', fill: fundo ?? ESTILO.fundoCabecalho } : undefined,
    children: filhos,
  });
}

function larguras(fracoes, n) {
  const f = fracoes ?? Array(n).fill(1 / n);
  const w = f.map((x) => Math.floor(x * LARGURA_TEXTO));
  w[w.length - 1] += LARGURA_TEXTO - w.reduce((a, b) => a + b, 0);
  return w;
}

async function blocoDocx(b) {
  switch (b.tipo) {
    case 'capa':
      return [
        ...Array.from({ length: 14 }, () => new Paragraph({})),
        new Paragraph({ style: 'Title', children: [new TextRun(b.titulo)] }),
        new Paragraph({ spacing: { after: 480 }, children: [new TextRun({ text: b.subtitulo, size: 26, color: ESTILO.suave })] }),
        ...(b.linhas ?? []).map((l) => new Paragraph({ children: runs(l, { color: ESTILO.suave }) })),
        new Paragraph({ children: [new PageBreak()] }),
      ];
    case 'h1':
      return [new Paragraph({ heading: 'Heading1', children: [new TextRun(b.texto)] })];
    case 'h2':
      return [new Paragraph({ heading: 'Heading2', children: [new TextRun(b.texto)] })];
    case 'p':
      return [new Paragraph({ children: runs(b.texto, b.suave ? { color: ESTILO.suave, size: 19 } : {}) })];
    case 'lista':
      return b.itens.map(
        (i) => new Paragraph({ numbering: { reference: b.numerada ? 'numerada' : 'marcadores', level: 0 }, children: runs(i) }),
      );
    case 'tabela': {
      const w = larguras(b.larguras, b.colunas.length);
      return [
        new Table({
          width: { size: LARGURA_TEXTO, type: WidthType.DXA },
          columnWidths: w,
          rows: [
            new TableRow({
              tableHeader: true,
              children: b.colunas.map((c, i) => celula([new Paragraph({ children: runs(c, { bold: true, size: 19 }) })], w[i], { cabecalho: true })),
            }),
            ...b.linhas.map(
              (l) => new TableRow({ cantSplit: true, children: l.map((c, i) => celula([new Paragraph({ children: runs(c, { size: 19 }) })], w[i])) }),
            ),
          ],
        }),
        new Paragraph({}),
      ];
    }
    case 'imagem':
      return [
        new Paragraph({ keepNext: Boolean(b.legenda), children: [await imagem(b.arquivo, Math.round(PX_TEXTO * (b.largura ?? 1)))] }),
        ...(b.legenda ? [new Paragraph({ children: runs(b.legenda, { color: ESTILO.suave, size: 18 }) })] : []),
      ];
    case 'galeria': {
      const n = b.colunas ?? 3;
      const w = larguras(undefined, n);
      const linhas = [];
      for (let i = 0; i < b.itens.length; i += n) linhas.push(b.itens.slice(i, i + n));
      const sem = { top: semBorda, bottom: semBorda, left: semBorda, right: semBorda };
      return [
        new Table({
          width: { size: LARGURA_TEXTO, type: WidthType.DXA },
          columnWidths: w,
          borders: { ...sem, insideHorizontal: semBorda, insideVertical: semBorda },
          rows: await Promise.all(
            linhas.map(
              async (linha) =>
                new TableRow({
                  cantSplit: true,
                  children: await Promise.all(
                    Array.from({ length: n }, async (_, k) => {
                      const item = linha[k];
                      const filhos = item
                        ? [
                            new Paragraph({ children: [await imagem(item.arquivo, Math.floor(PX_TEXTO / n) - 16)] }),
                            new Paragraph({
                              children: [
                                ...(item.marca
                                  ? [new TextRun({ text: item.marca === 'certo' ? 'Certo: ' : 'Evite: ', bold: true, size: 18, color: item.marca === 'certo' ? ESTILO.certo : ESTILO.errado })]
                                  : []),
                                ...runs(item.legenda, { color: ESTILO.suave, size: 18 }),
                              ],
                            }),
                          ]
                        : [new Paragraph({})];
                      return new TableCell({ width: { size: w[k], type: WidthType.DXA }, borders: sem, margins: { top: 60, bottom: 120, left: 60, right: 60 }, children: filhos });
                    }),
                  ),
                }),
            ),
          ),
        }),
        new Paragraph({}),
      ];
    }
    case 'paleta': {
      const w = larguras(undefined, b.cores.length);
      const sem = { top: semBorda, bottom: semBorda, left: semBorda, right: semBorda };
      return [
        new Table({
          width: { size: LARGURA_TEXTO, type: WidthType.DXA },
          columnWidths: w,
          rows: [
            new TableRow({
              height: { value: 800, rule: 'atLeast' },
              children: b.cores.map((c, i) => celula([new Paragraph({})], w[i], { fundo: c.hex.slice(1) })),
            }),
            new TableRow({
              children: b.cores.map(
                (c, i) =>
                  new TableCell({
                    width: { size: w[i], type: WidthType.DXA },
                    borders: sem,
                    children: [new Paragraph({ children: [new TextRun({ text: c.nome, size: 16, color: ESTILO.suave })] }), new Paragraph({ children: [new TextRun({ text: c.hex, size: 16, color: ESTILO.suave })] })],
                  }),
              ),
            }),
          ],
        }),
        new Paragraph({}),
      ];
    }
    case 'quebra':
      return [new Paragraph({ children: [new PageBreak()] })];
    default:
      throw new Error(`bloco desconhecido: ${b.tipo}`);
  }
}

export async function paraDocx(blocos, { titulo, rodape }) {
  const filhos = (await Promise.all(blocos.map(blocoDocx))).flat();
  const doc = new Document({
    title: titulo,
    creator: 'adv-landing',
    styles: {
      default: { document: { run: { font: FONTE_TEXTO, size: 21, color: ESTILO.tinta }, paragraph: { spacing: { after: 120, line: 300 } } } },
      paragraphStyles: [
        { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: FONTE_TITULO, size: 64, color: ESTILO.tinta }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          next: 'Normal',
          run: { font: FONTE_TITULO, size: 40, color: ESTILO.tinta },
          paragraph: { spacing: { before: 0, after: 240 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: ESTILO.fio, space: 6 } } },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          next: 'Normal',
          run: { font: FONTE_TITULO, size: 28, color: ESTILO.destaque },
          paragraph: { spacing: { before: 300, after: 100 }, keepNext: true, outlineLevel: 1 },
        },
      ],
    },
    numbering: {
      config: [
        { reference: 'marcadores', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }] },
        { reference: 'numerada', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }] },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1247, left: 1134, right: 1134 } } },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                children: [new TextRun({ text: `${rodape}\t`, size: 15, color: ESTILO.suave }), new TextRun({ children: [PageNumber.CURRENT], size: 15, color: ESTILO.suave })],
                tabStops: [{ type: 'right', position: LARGURA_TEXTO }],
              }),
            ],
          }),
        },
        children: filhos,
      },
    ],
  });
  return Packer.toBuffer(doc);
}
