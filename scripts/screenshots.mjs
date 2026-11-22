#!/usr/bin/env node
// Builda, serve e captura cada cliente em página inteira, desktop e mobile.
//   npm run screenshots                todos os clientes de clientes/
//   npm run screenshots -- <slug> ...  só os clientes indicados
// Saída: docs/screenshots/<slug>-desktop.png e <slug>-mobile.png (página inteira)
// e <slug>-tela.png (primeira tela do desktop, usada na tabela de temas do README).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { servir } from './servidor-estatico.mjs';

const RAIZ = 'clientes';
const SAIDA = 'docs/screenshots';

const TELAS = [
  { nome: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  { nome: 'mobile', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

function todosOsClientes() {
  return readdirSync(RAIZ, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(RAIZ, d.name, 'cliente.json')))
    .map((d) => d.name)
    .sort();
}

/**
 * Percorre a página tela a tela para disparar reveal, contadores e imagens
 * lazy; volta ao topo e espera as animações terminarem.
 */
async function assentar(pagina) {
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.evaluate(async () => {
    const passo = Math.round(window.innerHeight * 0.6);
    for (let y = 0; y < document.documentElement.scrollHeight; y += passo) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 150));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 300));
    window.scrollTo(0, 0);
  });
  await pagina.waitForLoadState('networkidle');
  await pagina.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))),
  );
  // Contadores e entradas do Motion rodam em JS, fora de getAnimations().
  await pagina.waitForTimeout(2500);
}

async function capturar(navegador, slug, url) {
  for (const { nome, ...opcoes } of TELAS) {
    const contexto = await navegador.newContext({ ...opcoes, reducedMotion: 'no-preference' });
    // Escolha de consentimento já feita (recusa): sem banner e sem terceiros.
    await contexto.addInitScript(() => localStorage.setItem('adv:consentimento', 'recusado'));
    const pagina = await contexto.newPage();
    await pagina.goto(url, { waitUntil: 'load' });
    await assentar(pagina);
    const destino = join(SAIDA, `${slug}-${nome}.png`);
    await pagina.screenshot({ path: destino, fullPage: true });
    console.log(`  ${destino}`);
    if (nome === 'desktop') {
      const tela = join(SAIDA, `${slug}-tela.png`);
      await pagina.screenshot({ path: tela });
      console.log(`  ${tela}`);
    }
    await contexto.close();
  }
}

const args = process.argv.slice(2);
const slugs = args.length ? args : todosOsClientes();
if (!slugs.length) {
  console.error(`Nenhum cliente encontrado em ${RAIZ}/.`);
  process.exit(1);
}

const build = spawnSync(process.execPath, ['scripts/build-cliente.mjs', ...slugs], { stdio: 'inherit' });
if (build.status !== 0) process.exit(build.status ?? 1);

mkdirSync(SAIDA, { recursive: true });
const navegador = await chromium.launch();
try {
  for (const slug of slugs) {
    console.log(`\n▸ Capturando ${slug}`);
    const servidor = await servir(join('dist', slug));
    try {
      await capturar(navegador, slug, `http://127.0.0.1:${servidor.address().port}/`);
    } finally {
      servidor.close();
    }
  }
} finally {
  await navegador.close();
}
