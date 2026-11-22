/**
 * Ícone de cada área de atuação, escolhido no build pelo título da área. Um
 * conjunto só, desenhado no mesmo grid de 24 com traço e cantos iguais, para
 * que todas as áreas de um site pareçam da mesma família. Área sem palavra
 * reconhecida recebe a balança.
 *
 * Cada ícone é uma lista de `d` de `<path>`; traço, ponta, cor, preenchimento
 * e placa vêm dos tokens `--areas-icone-*` do tema, que dão a cada um o seu
 * desenho. Temas cujas Áreas dispensam o ícone nem importam este arquivo.
 */
export const ICONES = {
  balanca: ['M12 3v17', 'M8 20h8', 'M5 7h14', 'M5 7l-3 7a3 3 0 0 0 6 0z', 'M19 7l-3 7a3 3 0 0 0 6 0z'],
  predio: ['M4 21V5l8-2v18', 'M12 8h8v13', 'M2 21h20', 'M7 8h2', 'M7 12h2', 'M7 16h2', 'M15 12h2', 'M15 16h2'],
  documento: ['M6 3h9l4 4v14H6z', 'M15 3v4h4', 'M9 11h7', 'M9 15h7', 'M9 19h4'],
  sacola: ['M5 8h14l-1 13H6z', 'M9 8V6a3 3 0 0 1 6 0v2'],
  casa: ['M3 11l9-7 9 7', 'M5 9.5V20h14V9.5', 'M10 20v-5h4v5'],
  chave: ['M3 15a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'M10 12l10-9', 'M16.5 6l3 3', 'M14 8.5l2 2'],
  maleta: ['M3 8h18v12H3z', 'M8 8V5h8v3', 'M3 13h18'],
  'guarda-chuva': ['M3 12a9 9 0 0 1 18 0z', 'M12 12v7a2 2 0 0 1-4 0'],
  calculadora: ['M6 3h12v18H6z', 'M9 7h6v3H9z', 'M9 14h.01', 'M12 14h.01', 'M15 14h.01', 'M9 17h.01', 'M12 17h.01', 'M15 17h.01'],
  escudo: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  cadeado: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4', 'M12 15v2'],
  coracao: ['M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10z'],
  folha: ['M5 19C5 10 11 5 20 5c0 9-5 15-14 15', 'M5 19l7-7'],
} as const satisfies Record<string, readonly string[]>;

export type NomeIcone = keyof typeof ICONES;

/**
 * Índices dos paths que são silhueta fechada (corpo do objeto, não alça nem
 * haste). O tema que desenha em duotom preenche só esses, por
 * `--areas-icone-preenchimento`; nos outros, o preenchimento fica vazio.
 */
export const FORMAS: Record<NomeIcone, readonly number[]> = {
  balanca: [3, 4],
  predio: [0, 1],
  documento: [0],
  sacola: [0],
  casa: [1],
  chave: [0],
  maleta: [0],
  'guarda-chuva': [0],
  calculadora: [0],
  escudo: [0],
  cadeado: [0],
  coracao: [0],
  folha: [0],
};

/**
 * Palavras (sem acento, minúsculas) que apontam para cada ícone. A ordem
 * importa: o tema mais específico vem antes, então "Contratos imobiliários"
 * fica com a chave e "Consumidor para empresas" com a sacola.
 */
const PALAVRAS: [NomeIcone, RegExp][] = [
  ['sacola', /consumidor/],
  // Antes da casa: "Inventário e Testamento" ao lado de "Direito de Família" não repete o ícone.
  ['documento', /testament/],
  ['casa', /famil|sucess|divorc|alimentos|heranca|inventario/],
  ['maleta', /trabalh/],
  ['guarda-chuva', /previd|aposentad|inss|seguridade/],
  ['calculadora', /tribut|fiscal|imposto/],
  ['escudo', /penal|criminal/],
  ['chave', /imobil|condomin|locac|usucapiao/],
  ['cadeado', /digital|dados|lgpd|tecnolog|internet/],
  ['coracao', /saude|medic/],
  ['folha', /ambient|agrar/],
  // Antes do prédio: "Contratos Empresariais" ao lado de "Direito Societário" não repete o ícone.
  ['documento', /contrat/],
  ['predio', /empresar|societ|startup|recuperacao judicial|falenc/],
];

export function iconeDaArea(titulo: string): NomeIcone {
  const normalizado = titulo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  return PALAVRAS.find(([, padrao]) => padrao.test(normalizado))?.[0] ?? 'balanca';
}
