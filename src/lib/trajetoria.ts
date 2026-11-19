import type { Cliente } from './schema';

/**
 * Anos desde o primeiro marco da trajetória e o ano desse marco. Só fato
 * tirado do `cliente.json`, calculado no build; sem marco, ou com marco no
 * ano corrente, não há número a mostrar.
 */
export function tempoDeTrajetoria(
  trajetoria: Cliente['trajetoria'],
  anoAtual = new Date().getFullYear(),
): { anos: number; desde: number } | undefined {
  if (trajetoria.length === 0) return undefined;
  const desde = Math.min(...trajetoria.map((t) => t.ano));
  const anos = anoAtual - desde;
  return anos >= 1 ? { anos, desde } : undefined;
}
