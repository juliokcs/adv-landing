/**
 * Semente da assinatura visual: tudo que é "derivado do nome" (monograma,
 * padrão, paleta) parte do mesmo hash, para o resultado ser estável entre builds.
 */

/** Maiúsculas sem acentos: "Érica" → "ERICA". */
export function normalizar(nome: string): string {
  return nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
}

/** FNV-1a de 32 bits sobre o nome normalizado. */
export function hashNome(nome: string): number {
  let h = 0x811c9dc5;
  for (const c of normalizar(nome).trim().replace(/\s+/g, ' ')) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Escolha estável: cada `k` usa uma faixa de bits diferente do hash. */
export function escolher<T>(opcoes: readonly T[], h: number, k: number): T {
  return opcoes[(h >>> (k * 5)) % opcoes.length]!;
}

/** Arredonda para duas casas (SVG enxuto). */
export const n2 = (n: number) => Math.round(n * 100) / 100;
