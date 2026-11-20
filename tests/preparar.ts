import { spawnSync } from 'node:child_process';
import { DEMOS } from '../scripts/demos.mjs';

/** Builda as demos uma vez antes dos testes; `SEM_BUILD=1` reaproveita o `dist/` existente. */
export default function preparar() {
  if (process.env.SEM_BUILD) return;
  const build = spawnSync(process.execPath, ['scripts/build-cliente.mjs', ...DEMOS], { stdio: 'inherit' });
  if (build.status !== 0) throw new Error('Build das demos falhou.');
}
