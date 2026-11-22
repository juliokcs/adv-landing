// Escolhe quais clientes o deploy automático publica a partir dos arquivos alterados num push.

export interface ClientePublicavel {
  slug: string;
  /** Projeto do Cloudflare Pages (`cloudflare` no cliente.json); sem ele o cliente não é publicado. */
  projeto?: string;
}

export type AlvoDeploy = Required<ClientePublicavel>;

// Arquivos que entram no build de todo cliente; mudar um deles republica todos.
const COMPARTILHADOS = [/^src\//, /^public\//, /^astro\.config\.mjs$/, /^package(-lock)?\.json$/, /^tsconfig\.json$/, /^scripts\/build-cliente\.mjs$/];
// Testes ficam em src/ mas não vão para o site.
const FORA_DO_SITE = /\.test\.ts$/;

export function alvosDoDeploy(arquivos: string[], clientes: ClientePublicavel[]): AlvoDeploy[] {
  const caminhos = arquivos.map((a) => a.replaceAll('\\', '/')).filter((a) => !FORA_DO_SITE.test(a));
  const publicaveis = clientes.filter((c): c is AlvoDeploy => Boolean(c.projeto));

  if (caminhos.some((a) => COMPARTILHADOS.some((padrao) => padrao.test(a)))) return publicaveis;

  const alterados = new Set(caminhos.map((a) => /^clientes\/([^/]+)\//.exec(a)?.[1]).filter(Boolean));
  return publicaveis.filter((c) => alterados.has(c.slug));
}
