import type { Cliente } from './schema';

type Pessoa = Cliente['equipe'][number];

/** Cargo de sócio ("Sócia fundadora", "Advogado sócio"), sem confundir com "Associado". */
const SOCIO = /(^|\s)s[óo]ci[oa]/i;

export const ehSocio = (pessoa: Pick<Pessoa, 'cargo'>) => SOCIO.test(pessoa.cargo);

export const socios = (cliente: Pick<Cliente, 'equipe'>) => cliente.equipe.filter(ehSocio);

/** Sócios e demais integrantes, cada grupo na ordem do `cliente.json`. */
export function gruposEquipe(equipe: Cliente['equipe']): { socios: Pessoa[]; demais: Pessoa[] } {
  return { socios: equipe.filter(ehSocio), demais: equipe.filter((p) => !ehSocio(p)) };
}
