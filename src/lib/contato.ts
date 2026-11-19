/**
 * Dados da seção "Contato" que não dependem do navegador: endpoint do
 * Web3Forms, páginas de destino e a formatação dos canais diretos.
 */

export const ENDPOINT_WEB3FORMS = 'https://api.web3forms.com/submit';

/** Política de privacidade do site (página criada pela #30). */
export const CAMINHO_PRIVACIDADE = '/privacidade/';

/** Para onde o Web3Forms leva o visitante depois do envio sem JS. */
export const CAMINHO_ENVIADO = '/mensagem-enviada/';

/** `5531999990000` vira `(31) 99999-0000`; fixo com 8 dígitos vira `(31) 3333-0000`. */
export function formatarWhatsapp(numero: string): string {
  const local = numero.replace(/\D/g, '').replace(/^55/, '');
  const ddd = local.slice(0, 2);
  const resto = local.slice(2);
  const corte = resto.length - 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

/** Link `wa.me` com a mensagem inicial já escrita na conversa. */
export function hrefWhatsapp(numero: string, mensagem: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

/** `tel:` só com dígitos e o `+` inicial. */
export function hrefTelefone(telefone: string): string {
  return `tel:${telefone.trim().replace(/(?!^\+)[^\d]/g, '')}`;
}
