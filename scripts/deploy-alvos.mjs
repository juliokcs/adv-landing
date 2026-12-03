#!/usr/bin/env node
// Lista, em JSON, os clientes que o deploy deve publicar: [{ "slug", "projeto" }].
//   node scripts/deploy-alvos.mjs <slug>          um cliente (falha se ele não tiver `cloudflare`)
//   node scripts/deploy-alvos.mjs --todos         todos os clientes com `cloudflare`
//   node scripts/deploy-alvos.mjs --desde <sha>   os afetados pelos commits depois de <sha>
// No GitHub Actions, grava também `alvos=<json>` em $GITHUB_OUTPUT.
// A regra fica em src/lib/deploy.ts (Node 22.18+ executa o TypeScript direto).
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { alvosDoDeploy } from '../src/lib/deploy.ts';

const RAIZ = 'clientes';

const clientes = readdirSync(RAIZ, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(posix.join(RAIZ, d.name, 'cliente.json')))
  .map((d) => ({
    slug: d.name,
    projeto: JSON.parse(readFileSync(posix.join(RAIZ, d.name, 'cliente.json'), 'utf8')).cloudflare,
  }))
  .sort((a, b) => a.slug.localeCompare(b.slug));

function existeCommit(sha) {
  try {
    execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function falhar(mensagem) {
  console.error(mensagem);
  process.exit(1);
}

const [opcao, valor] = process.argv.slice(2);
let alvos;

if (opcao === '--todos') {
  alvos = alvosDoDeploy(['src/'], clientes);
} else if (opcao === '--desde') {
  // Sem base para comparar, publica todos: primeiro push de um branch (SHA zerado) ou
  // force-push, que deixa o SHA anterior inexistente no clone do runner.
  const semBase = !valor || /^0+$/.test(valor) || !existeCommit(valor);
  const arquivos = semBase
    ? ['src/']
    : execFileSync('git', ['diff', '--name-only', valor, 'HEAD'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  alvos = alvosDoDeploy(arquivos, clientes);
} else if (opcao) {
  const cliente = clientes.find((c) => c.slug === opcao);
  if (!cliente) falhar(`Cliente "${opcao}" não encontrado em ${RAIZ}/.`);
  if (!cliente.projeto) falhar(`clientes/${opcao}/cliente.json não tem "cloudflare" (nome do projeto no Cloudflare Pages).`);
  alvos = [cliente];
} else {
  falhar('Uso: node scripts/deploy-alvos.mjs <slug> | --todos | --desde <sha>');
}

const json = JSON.stringify(alvos);
console.log(json);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `alvos=${json}\n`);
