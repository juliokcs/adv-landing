import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as fontkit from 'fontkit';
import { gerarMonograma, type EstiloMonograma } from '../assinatura/monograma';
import type { Fonte } from './fontes';
import { TAMANHO_OG } from './seo';
import { slugify } from './slug';

/**
 * Imagem Open Graph (1200×630) em SVG: monograma, nome, OAB e cidade, nas
 * fontes e cores do tema. O texto vira contorno (`<path>`) com o fontkit, a
 * partir do mesmo woff2 do Fontsource que o site usa; assim o PNG final não
 * depende de fonte instalada na máquina do build.
 */

/** woff2 `latin` do pacote Fontsource da família ("Fraunces Variable" → `fraunces-latin-opsz-normal.woff2`). */
export function arquivoFonte(fonte: Pick<Fonte, 'familia'>, raiz = process.cwd()): string {
  const pacote = slugify(fonte.familia.replace(/ Variable$/, ''));
  const pasta = join(raiz, 'node_modules', '@fontsource-variable', pacote, 'files');
  const padrao = new RegExp(`^${pacote}-latin-[a-z]+-normal\\.woff2$`);
  const arquivo = readdirSync(pasta).find((nome) => padrao.test(nome));
  if (!arquivo) throw new Error(`woff2 latin não encontrado para "${fonte.familia}" em ${pasta}`);
  return join(pasta, arquivo);
}

type Face = { fonte: fontkit.Font; tamanho: number };

function carregar(caminho: string, peso: number): fontkit.Font {
  const fonte = fontkit.create(readFileSync(caminho)) as fontkit.Font;
  return 'wght' in fonte.variationAxes ? fonte.getVariation({ wght: peso }) : fonte;
}

function largura({ fonte, tamanho }: Face, texto: string): number {
  return (fonte.layout(texto).advanceWidth * tamanho) / fonte.unitsPerEm;
}

/** Contorno do texto a partir de (x, linha de base y). */
function contorno({ fonte, tamanho }: Face, texto: string, x: number, y: number): string {
  const escala = tamanho / fonte.unitsPerEm;
  const run = fonte.layout(texto);
  let cursor = 0;
  return run.glyphs
    .map((glifo, i) => {
      const pos = run.positions[i]!;
      const d = glifo.path
        .scale(escala, -escala)
        .translate(x + (cursor + pos.xOffset) * escala, y - pos.yOffset * escala)
        .toSVG();
      cursor += pos.xAdvance;
      return d;
    })
    .join('');
}

/** Quebra em até `linhas` linhas que caibam em `max`; devolve `undefined` se não couber. */
function quebrar(face: Face, texto: string, max: number, linhas: number): string[] | undefined {
  const resultado: string[] = [];
  for (const palavra of texto.split(/\s+/)) {
    const atual = resultado.at(-1);
    if (atual !== undefined && largura(face, `${atual} ${palavra}`) <= max) resultado[resultado.length - 1] = `${atual} ${palavra}`;
    else resultado.push(palavra);
  }
  return resultado.length <= linhas && resultado.every((l) => largura(face, l) <= max) ? resultado : undefined;
}

export interface DadosOg {
  nome: string;
  oab: string;
  local: string;
  monograma: EstiloMonograma;
  fontes: Fonte[];
  cores: { fundo: string; texto: string; suave: string; destaque: string };
}

export function svgOg(d: DadosOg): string {
  const { largura: L, altura: A } = TAMANHO_OG;
  const titulo = arquivoFonte(d.fontes[0]!);
  const corpo = arquivoFonte(d.fontes[1] ?? d.fontes[0]!);

  const margem = 88;
  const lado = 300;
  const xTexto = margem + lado + 80;
  const max = L - xTexto - margem;

  // Nome no maior corpo que caiba em até duas linhas.
  let nome: Face = { fonte: carregar(titulo, 500), tamanho: 76 };
  let linhas = quebrar(nome, d.nome, max, 2);
  while (!linhas && nome.tamanho > 40) {
    nome = { ...nome, tamanho: nome.tamanho - 4 };
    linhas = quebrar(nome, d.nome, max, 2);
  }
  linhas ??= [d.nome];
  const entrelinha = nome.tamanho * 1.12;

  const info: Face = { fonte: carregar(corpo, 400), tamanho: 30 };
  const alturaBloco = linhas.length * entrelinha + 40 + 2 * 44;
  let y = (A - alturaBloco) / 2 + nome.tamanho * 0.8;
  const caminhosNome = linhas.map((linha, i) => contorno(nome, linha, xTexto, y + i * entrelinha)).join('');
  y += (linhas.length - 1) * entrelinha + 40;
  const fio = `<rect x="${xTexto}" y="${y - 10}" width="64" height="3" fill="${d.cores.destaque}"/>`;
  const caminhosInfo = [d.oab, d.local].map((t, i) => contorno(info, t, xTexto, y + 44 * (i + 1))).join('');

  const m = gerarMonograma(d.nome, d.monograma);
  const tracos = m.tracos
    .map(({ atributos: a }) => `<path d="${a.d}"${a.transform ? ` transform="${a.transform}"` : ''} stroke-width="${a['stroke-width']}"/>`)
    .join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}" viewBox="0 0 ${L} ${A}">` +
    `<rect width="${L}" height="${A}" fill="${d.cores.fundo}"/>` +
    `<rect x="0" y="${A - 12}" width="${L}" height="12" fill="${d.cores.destaque}"/>` +
    `<svg x="${margem}" y="${(A - lado) / 2}" width="${lado}" height="${lado}" viewBox="${m.viewBox}">` +
    `<g fill="none" stroke="${d.cores.destaque}" stroke-linecap="round" stroke-linejoin="round">${tracos}</g></svg>` +
    `<path d="${caminhosNome}" fill="${d.cores.texto}"/>` +
    fio +
    `<path d="${caminhosInfo}" fill="${d.cores.suave}"/>` +
    `</svg>`
  );
}
