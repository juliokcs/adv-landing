/**
 * Depoimento que fala de resultado fere o Provimento 205/2021 (vedação a
 * promessa ou divulgação de resultado). A lista cobre os termos mais comuns em
 * depoimento de cliente; quando o lint OAB (#28) existir, ele absorve esta
 * checagem.
 *
 * Os padrões são sem acento: o texto é normalizado antes, porque `\b` do
 * JavaScript não reconhece letra acentuada como parte da palavra.
 */
const TERMOS_DE_RESULTADO: [RegExp, string][] = [
  [/\bganh(ei|amos|ou|aram|ar|ando|o|a)\b/, 'ganhar'],
  [/\bvenc(i|emos|eu|eram|er|endo)\b/, 'vencer'],
  [/\bvitoria\b/, 'vitória'],
  [/\bexito\b/, 'êxito'],
  [/\bresultados?\b/, 'resultado'],
  [/\bindenizac(ao|oes)\b/, 'indenização'],
  [/\babsolv(i|ido|ida|icao|eu|eram)\b/, 'absolvição'],
  [/\brecuper(ei|amos|ou|aram|ar)\b/, 'recuperar'],
  [/\bsentenca\s+favoravel\b/, 'sentença favorável'],
  [/r\$\s*\d|\d\s*%/, 'valor ou percentual'],
];

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Termos de resultado encontrados no texto (vazio quando o texto está limpo). */
export function termosDeResultado(texto: string): string[] {
  const limpo = normalizar(texto);
  return TERMOS_DE_RESULTADO.filter(([padrao]) => padrao.test(limpo)).map(([, termo]) => termo);
}
