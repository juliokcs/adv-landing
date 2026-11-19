import type { Cliente } from '../../lib/schema';
import { tempoDeTrajetoria } from '../../lib/trajetoria';

export interface Numero {
  valor: number;
  rotulo: string;
}

/** Cargo de sócio ("Sócia fundadora", "Advogado sócio"), sem confundir com "Associado". */
const SOCIO = /(^|\s)s[óo]ci[oa]/i;

export const socios = (cliente: Pick<Cliente, 'equipe'>) => cliente.equipe.filter((p) => SOCIO.test(p.cargo));

const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios);

/**
 * Números da faixa do hero. Só fatos de estrutura e trajetória, tirados do
 * `cliente.json`; resultado, causa ganha ou cliente atendido nunca entram
 * (Provimento 205/2021). Item sem dado não aparece.
 */
export function numerosTrajetoria(
  cliente: Pick<Cliente, 'trajetoria' | 'areas' | 'equipe'>,
  anoAtual = new Date().getFullYear(),
): Numero[] {
  const numeros: Numero[] = [];

  const anos = tempoDeTrajetoria(cliente.trajetoria, anoAtual)?.anos;
  if (anos) numeros.push({ valor: anos, rotulo: plural(anos, 'ano de trajetória', 'anos de trajetória') });

  const areas = cliente.areas.length;
  numeros.push({ valor: areas, rotulo: plural(areas, 'área de atuação', 'áreas de atuação') });

  const nSocios = socios(cliente).length;
  if (nSocios > 0) numeros.push({ valor: nSocios, rotulo: plural(nSocios, 'sócio', 'sócios') });

  const equipe = cliente.equipe.length;
  if (equipe > nSocios) numeros.push({ valor: equipe, rotulo: plural(equipe, 'pessoa na equipe', 'pessoas na equipe') });

  return numeros;
}
