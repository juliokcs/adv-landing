import type { Cliente } from './schema';

type Endereco = Cliente['endereco'];

/** Linhas do endereço como aparecem no site: rua e número, bairro e cidade, CEP. */
export function linhasEndereco(e: Endereco): string[] {
  const cep = e.cep.includes('-') ? e.cep : `${e.cep.slice(0, 5)}-${e.cep.slice(5)}`;
  return [
    `${e.logradouro}, ${e.numero}${e.complemento ? `, ${e.complemento}` : ''}`,
    `${e.bairro}, ${e.cidade}/${e.uf}`,
    `CEP ${cep}`,
  ];
}

/** Endereço numa linha só, para busca no mapa (sem complemento, que atrapalha a geocodificação). */
function consulta(e: Endereco): string {
  return encodeURIComponent(`${e.logradouro}, ${e.numero} - ${e.bairro}, ${e.cidade} - ${e.uf}, ${e.cep}`);
}

/**
 * Endereços do Google Maps sem chave de API: rota até o escritório, o mesmo
 * lugar no site do Maps (destino do link quando não há JS) e o iframe, que só
 * é criado no clique.
 */
export function urlsMapa(e: Endereco) {
  const q = consulta(e);
  return {
    comoChegar: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    abrir: `https://www.google.com/maps/search/?api=1&query=${q}`,
    embutido: `https://maps.google.com/maps?q=${q}&output=embed`,
  };
}
