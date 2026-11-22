#!/usr/bin/env node
// Gera a planilha de briefing em branco a partir do schema, da biblioteca de áreas e do checklist OAB.
//   npm run planilha
// Saída: docs/entregaveis/briefing-cliente.xlsx. Rode de novo quando mudar um desses três.
import { mkdirSync } from 'node:fs';
import { criarPlanilha } from '../src/lib/planilha.ts';

const SAIDA = 'docs/entregaveis/briefing-cliente.xlsx';

mkdirSync('docs/entregaveis', { recursive: true });
await criarPlanilha().xlsx.writeFile(SAIDA);
console.log(`Gerado ${SAIDA}.`);
