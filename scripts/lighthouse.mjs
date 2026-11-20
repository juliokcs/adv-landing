#!/usr/bin/env node
// Builda e audita as demos com Lighthouse CI (mobile), usando lighthouserc.json.
//   npm run lighthouse                 as 4 demos (uma por tema)
//   npm run lighthouse -- <slug> ...   só os clientes indicados
// Audita todas as páginas de cada site, menos a confirmação do formulário, que é
// `noindex` de propósito e perderia em SEO. Falha se alguma categoria ficar abaixo
// de 95. Relatórios em .lighthouseci/<slug>/.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const DEMOS = ['helena-prado', 'livia-saraiva', 'bastos-arruda-lemos', 'marina-tavares'];
const LHCI = fileURLToPath(new URL('../node_modules/@lhci/cli/src/cli.js', import.meta.url));
const CATEGORIAS = ['performance', 'accessibility', 'best-practices', 'seo'];

const slugs = process.argv.slice(2).length ? process.argv.slice(2) : DEMOS;
// Chromium do Playwright: dispensa Chrome instalado na máquina ou no CI.
const env = { ...process.env, CHROME_PATH: chromium.executablePath() };

function rodar(args) {
  return spawnSync(process.execPath, args, { stdio: 'inherit', env }).status === 0;
}

/** Notas da execução mediana de cada página, lidas do manifesto que o LHCI grava. */
function notas(slug, pasta) {
  const manifesto = JSON.parse(readFileSync(join(pasta, 'manifest.json'), 'utf8'));
  return manifesto
    .filter((r) => r.isRepresentativeRun)
    .map((r) => [
      `${slug}${new URL(r.url).pathname.replace(/index\.html$/, '')}`,
      ...CATEGORIAS.map((c) => Math.round(r.summary[c] * 100)),
    ]);
}

if (!rodar(['scripts/build-cliente.mjs', ...slugs])) process.exit(1);

const resumo = [];
const falhas = [];
for (const slug of slugs) {
  console.log(`\n▸ Lighthouse ${slug}`);
  const pasta = `.lighthouseci/${slug}`;
  const ok = rodar([
    LHCI,
    'autorun',
    `--collect.staticDistDir=dist/${slug}`,
    `--upload.outputDir=${pasta}`,
  ]);
  if (!ok) falhas.push(slug);
  resumo.push(...notas(slug, pasta));
}

console.log(`\n| Página | ${CATEGORIAS.join(' | ')} |\n|---|${CATEGORIAS.map(() => '---').join('|')}|`);
for (const linha of resumo) console.log(`| ${linha.join(' | ')} |`);

if (falhas.length) {
  console.error(`\nAbaixo de 95: ${falhas.join(', ')}`);
  process.exit(1);
}
