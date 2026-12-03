// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { carregarCliente } from './src/lib/cliente.ts';
import { CAMINHO_ENVIADO } from './src/lib/contato.ts';
import { montagem } from './src/temas/index.ts';

// Um build por cliente: `CLIENTE=<slug>` define a URL do site, a pasta de saída,
// o tema e as seções. Sem CLIENTE (ex.: `astro check`), a config fica neutra.
const slug = process.env.CLIENTE;
const cliente = slug ? carregarCliente(slug) : undefined;

export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  site: cliente?.site,
  outDir: slug ? `./dist/${slug}` : './dist',
  // Sitemap só com `site`; a página de confirmação do formulário é `noindex` e fica de fora.
  integrations: cliente ? [sitemap({ filter: (pagina) => !pagina.endsWith(CAMINHO_ENVIADO) })] : [],
  // `assetsInlineLimit: 0` mantém todo script em arquivo próprio (CSP `script-src 'self'`, sem hashes por build).
  vite: { plugins: cliente ? [montagem(cliente)] : [], build: { assetsInlineLimit: 0 } },
});
