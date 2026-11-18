/** Cálculos puros do movimento, sem DOM, para poderem ser testados. */

/**
 * Atraso, em ms, do item `indice` de um lote que entra na tela junto.
 * O teto evita que o último card de uma lista longa demore a aparecer.
 */
export function atrasoEscalonado(indice: number, passo = 80, maxPassos = 5): number {
  return Math.min(indice, maxPassos) * passo;
}

export interface AlvoContador {
  valor: number;
  casas: number;
}

/** Lê `data-contador` (número com ponto decimal, ex. `1200` ou `4.5`). */
export function lerAlvoContador(atributo: string | undefined): AlvoContador | null {
  if (!atributo || !/^\d+(\.\d+)?$/.test(atributo.trim())) return null;
  const texto = atributo.trim();
  return { valor: Number(texto), casas: texto.split('.')[1]?.length ?? 0 };
}

const formatadores = new Map<number, Intl.NumberFormat>();

/** Formata em pt-BR com número fixo de casas (`1.200`, `4,5`). */
export function formatarContador(valor: number, casas: number): string {
  let formatador = formatadores.get(casas);
  if (!formatador) {
    formatador = new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    });
    formatadores.set(casas, formatador);
  }
  return formatador.format(valor);
}
