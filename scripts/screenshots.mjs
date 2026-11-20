#!/usr/bin/env node
// Builda, serve e captura cada cliente em página inteira, desktop e mobile.
//   npm run screenshots                todos os clientes de clientes/
//   npm run screenshots -- <slug> ...  só os clientes indicados
// Saída: docs/screenshots/<slug>-desktop.png e <slug>-mobile.png.
import { spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright';

const RAIZ = 'clientes';
const SAIDA = 'docs/screenshots';

const TELAS = [
  { nome: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  { nome: 'mobile', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

function todosOsClientes() {
  return readdirSync(RAIZ, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(RAIZ, d.name, 'cliente.json')))
    .map((d) => d.name)
    .sort();
}

/** Servidor estático mínimo para dist/<slug>/, em porta livre. */
function servir(pasta) {
  const base = resolve(pasta);
  const servidor = createServer((req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let arquivo = normalize(join(base, caminho));
    if (!arquivo.startsWith(base)) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(arquivo) && statSync(arquivo).isDirectory()) arquivo = join(arquivo, 'index.html');
    else if (!existsSync(arquivo) && existsSync(`${arquivo}.html`)) arquivo = `${arquivo}.html`;
    if (!existsSync(arquivo)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TIPOS[extname(arquivo)] ?? 'application/octet-stream' });
    createReadStream(arquivo).pipe(res);
  });
  return new Promise((ok) => servidor.listen(0, '127.0.0.1', () => ok(servidor)));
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
