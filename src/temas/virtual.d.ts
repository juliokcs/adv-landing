// Módulos gerados por `montagem()` em `src/temas/index.ts`.
declare module 'virtual:adv/tema' {
  const tema: import('./tipos').DefinicaoTema;
  export default tema;
}

declare module 'virtual:adv/secoes' {
  const secoes: [import('../lib/schema').Secao, import('./tipos').ComponenteSecao][];
  export default secoes;
}

declare module 'virtual:adv/fotos' {
  /** Fotos citadas no `cliente.json`, pelo nome do arquivo. */
  const fotos: Record<string, import('astro').ImageMetadata>;
  export default fotos;
}
