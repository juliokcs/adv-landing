// @ts-check
import { defineConfig } from 'astro/config';
import { carregarCliente } from './src/lib/cliente.ts';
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
  vite: { plugins: cliente ? [montagem(cliente)] : [] },
});
