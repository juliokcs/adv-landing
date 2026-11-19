/**
 * `/og.png`: imagem Open Graph do cliente, gerada no build (`src/lib/og.ts`)
 * e convertida para PNG com o sharp.
 */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import tema from 'virtual:adv/tema';
import { gerarPaleta } from '../assinatura/paleta';
import { carregarCliente } from '../lib/cliente';
import { svgOg } from '../lib/og';

export const GET: APIRoute = async () => {
  const cliente = carregarCliente();
  const paleta = gerarPaleta({ nome: cliente.nome, ...cliente.cores }, tema.paleta);
  const svg = svgOg({
    nome: cliente.nome,
    oab: `OAB/${cliente.oab.uf} ${cliente.oab.numero}`,
    local: `Advocacia em ${cliente.endereco.cidade}/${cliente.endereco.uf}`,
    monograma: tema.monograma,
    fontes: tema.fontes,
    cores: {
      fundo: paleta['--cor-fundo'],
      texto: paleta['--cor-texto'],
      suave: paleta['--cor-texto-suave'],
      destaque: paleta['--cor-destaque'],
    },
  });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
