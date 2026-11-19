/** `/robots.txt` com o endereço do sitemap do cliente. */
import type { APIRoute } from 'astro';
import { robotsTxt } from '../lib/seo';

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('robots.txt precisa de `site`: rode o build com CLIENTE=<slug>.');
  return new Response(robotsTxt(site), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
