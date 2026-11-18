// @ts-check
import { defineConfig } from 'astro/config';
import { carregarCliente } from './src/lib/cliente.ts';

// Um build por cliente: `CLIENTE=<slug>` define a URL do site e a pasta de saída.
// Sem CLIENTE (ex.: `astro check`), a config fica neutra.
const slug = process.env.CLIENTE;
const cliente = slug ? carregarCliente(slug) : undefined;

export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  site: cliente?.site,
  outDir: slug ? `./dist/${slug}` : './dist',
});
