#!/usr/bin/env node
// Verifica os textos de cada cliente contra o docs/checklist-oab.md.
//   node scripts/lint-oab.mjs            todos os clientes de clientes/
//   node scripts/lint-oab.mjs <slug>…    só os clientes indicados
// Erro falha com código 1; aviso só é mostrado, para revisão humana.
// A lógica fica em src/lib/lint-oab.ts (Node 22.18+ executa o TypeScript direto).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { verificarArtigo, verificarCliente } from '../src/lib/lint-oab.ts';

const RAIZ = 'clientes';

const slugs = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(RAIZ, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(posix.join(RAIZ, d.name, 'cliente.json')))
      .map((d) => d.name)
      .sort();

const achados = [];
for (const slug of slugs) {
  const json = posix.join(RAIZ, slug, 'cliente.json');
  for (const a of verificarCliente(JSON.parse(readFileSync(json, 'utf8')))) achados.push({ ...a, arquivo: json });

  const pasta = posix.join(RAIZ, slug, 'artigos');
  if (!existsSync(pasta)) continue;
  for (const nome of readdirSync(pasta).filter((n) => n.endsWith('.md')).sort()) {
    const md = posix.join(pasta, nome);
    for (const a of verificarArtigo(readFileSync(md, 'utf8'))) achados.push({ ...a, arquivo: md });
  }
}

for (const a of achados) {
  const linha = `${a.arquivo} › ${a.campo}: ${a.categoria} "${a.trecho}"`;
  if (a.nivel === 'erro') console.error(`✗ ${linha}`);
  else console.warn(`! ${linha}`);
}

const erros = achados.filter((a) => a.nivel === 'erro').length;
const avisos = achados.length - erros;
console.log(`Lint OAB: ${slugs.length} cliente(s), ${erros} erro(s), ${avisos} aviso(s) para revisão.`);
if (erros) {
  console.error('Reescreva os trechos marcados com ✗ (ver docs/checklist-oab.md).');
  process.exit(1);
}
