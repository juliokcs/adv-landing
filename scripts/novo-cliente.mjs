#!/usr/bin/env node
// Cria clientes/<slug>/ a partir de perguntas de briefing, já validado pelo schema.
//   npm run novo-cliente
// Enter aceita a sugestão entre colchetes. Ctrl+C cancela sem gravar nada.
// A lógica fica em src/lib/novo-cliente.ts (Node 22.18+ executa o TypeScript direto).
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { entrevistar, salvarCliente } from '../src/lib/novo-cliente.ts';

const RAIZ = 'clientes';

if (process.argv.includes('--de-planilha')) {
  console.error('--de-planilha ainda não está disponível (ver issue #46).');
  process.exit(1);
}

const rl = createInterface({ input: stdin, output: stdout });
rl.on('SIGINT', () => cancelar());
// Iterador de linhas em vez de rl.question: com stdin em pipe, question perde linhas já lidas.
const linhas = rl[Symbol.asyncIterator]();

function cancelar() {
  console.log('\nCancelado; nada foi gravado.');
  process.exit(130);
}

async function perguntar({ rotulo, padrao }) {
  stdout.write(`${rotulo}${padrao ? ` [${padrao}]` : ''}: `);
  const { value, done } = await linhas.next();
  if (done) cancelar();
  return value;
}

try {
  console.log('Novo cliente. Enter aceita a sugestão entre colchetes.\n');
  const { slug, cliente } = await entrevistar(perguntar, {
    raiz: RAIZ,
    avisar: (mensagem) => console.log(`  ! ${mensagem}`),
  });
  const arquivo = salvarCliente(slug, cliente, RAIZ);
  console.log(`\nCriado ${arquivo}.`);
  console.log(`Revise os textos com docs/checklist-oab.md, coloque as fotos em ${RAIZ}/${slug}/fotos/ e rode:`);
  console.log(`  CLIENTE=${slug} npm run dev`);
} finally {
  rl.close();
}
