/**
 * Contrato de um tema. Cada tema é uma pasta `src/temas/<id>/` com:
 *
 * - `index.ts`: exporta por padrão um `DefinicaoTema` e importa o `tokens.css`.
 * - `tokens.css`: escala, fontes e espaçamento, na camada `tema`. Cores não
 *   entram ali: vêm de `paleta`, que passa pela correção de contraste AA.
 * - `secoes/<secao>.astro` (opcional): variante própria de uma seção, que troca
 *   a estrutura, não só a cor. Seção sem variante usa `src/secoes/<secao>.astro`.
 *   O momento memorável do tema vive na sua variante de `hero`.
 *
 * Quem escolhe o tema e as seções é o `cliente.json`; `src/temas/index.ts` monta
 * os módulos `virtual:adv/*` com só o que foi escolhido, então seção desligada
 * e tema não usado não emitem HTML, CSS nem JS.
 */
import type { EstiloMonograma } from '../assinatura/monograma';
import type { FamiliaPadrao } from '../assinatura/padrao';
import type { TokensPaleta } from '../assinatura/paleta';
import type { ClienteCarregado } from '../lib/cliente';
import type { Fonte } from '../lib/fontes';
import type { Secao, Tema } from '../lib/schema';

export interface DefinicaoTema {
  id: Tema;
  fontes: Fonte[];
  paleta: TokensPaleta;
  monograma: EstiloMonograma;
  padrao: FamiliaPadrao;
  /** O hero do tema já mostra `fotos.retrato`; a seção Sobre usa então a foto do escritório. */
  retratoNoHero?: boolean;
}

/** Props que toda seção recebe do montador. */
export interface PropsSecao {
  cliente: ClienteCarregado;
  tema: DefinicaoTema;
  /** `id` do elemento raiz da seção: âncora da navegação. */
  id: Secao;
}

// Componente .astro; o tipo exato é interno do Astro.
export type ComponenteSecao = (props: PropsSecao) => any;
