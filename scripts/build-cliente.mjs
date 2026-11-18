#!/usr/bin/env node
// Gera cada site isolado em dist/<slug>/.
//   npm run build -- <slug>   um cliente
//   npm run build:todos       todos os clientes de clientes/
//   CLIENTE=<slug> npm run build
// Sem slug nem CLIENTE, gera todos.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// CLI do Astro chamado direto pelo Node: sem shell e igual em Windows e Unix.
const ASTRO = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));

const RAIZ = 'clientes';

function todosOsClientes() {
  return readdirSync(RAIZ, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(RAIZ, d.name, 'cliente.json')))
    .map((d) => d.name)
    .sort();
}

function construir(slug) {
  console.log(`\n▸ Gerando ${slug} → dist/${slug}/`);
  const { status } = spawnSync(process.execPath, [ASTRO, 'build'], {
    stdio: 'inherit',
    env: { ...process.env, CLIENTE: slug },
  });
  return status === 0;
}

const args = process.argv.slice(2);
const slugs = args.includes('--todos')
  ? todosOsClientes()
  : args.length
    ? args
    : process.env.CLIENTE
      ? [process.env.CLIENTE]
      : todosOsClientes();

if (!slugs.length) {
  console.error(`Nenhum cliente encontrado em ${RAIZ}/.`);
  process.exit(1);
}

const falhas = slugs.filter((slug) => !construir(slug));
if (falhas.length) {
  console.error(`\nFalhou: ${falhas.join(', ')}`);
  process.exit(1);
}
console.log(`\nPronto: ${slugs.map((s) => `dist/${s}/`).join(', ')}`);
