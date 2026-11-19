import type { Cliente } from './schema';

/**
 * Serviços de terceiros que um site pode acionar, conforme o que o cliente
 * ligou. Alimentam a política de privacidade e decidem se o banner de
 * consentimento existe: só aparece quando algum serviço depende dele.
 */

export type Terceiro = {
  nome: string;
  finalidade: string;
  /** Quando o serviço recebe dados do visitante. */
  quando: string;
  /** Só carrega depois do consentimento (base legal: art. 7º, I, da LGPD). */
  consentimento: boolean;
  politica: string;
};

export function terceiros(cliente: Pick<Cliente, 'secoes' | 'web3forms'>): Terceiro[] {
  const lista: Terceiro[] = [
    {
      nome: 'Cloudflare',
      finalidade: 'Hospedagem do site. Registra dados técnicos de cada acesso, como endereço IP e navegador, para segurança e funcionamento.',
      quando: 'Em toda visita.',
      consentimento: false,
      politica: 'https://www.cloudflare.com/privacypolicy/',
    },
  ];
  if (cliente.secoes.includes('contato') && cliente.web3forms) {
    lista.push({
      nome: 'Web3Forms',
      finalidade: 'Recebe a mensagem do formulário de contato e a encaminha ao e-mail do escritório.',
      quando: 'Só quando você envia o formulário.',
      consentimento: false,
      politica: 'https://web3forms.com/privacy',
    });
  }
  if (cliente.secoes.includes('localizacao')) {
    lista.push({
      nome: 'Google Maps',
      finalidade: 'Mostra o mapa com o endereço do escritório. Depois de carregado, o Google pode gravar cookies e receber dados da sua navegação.',
      quando: 'Só depois que você aceita no aviso de privacidade ou clica em "Mostrar mapa".',
      consentimento: true,
      politica: 'https://policies.google.com/privacy',
    });
  }
  lista.push({
    nome: 'WhatsApp (Meta)',
    finalidade: 'Abre a conversa com o escritório no aplicativo ou no site do WhatsApp.',
    quando: 'Só quando você toca em um link do WhatsApp.',
    consentimento: false,
    politica: 'https://www.whatsapp.com/legal/privacy-policy',
  });
  return lista;
}

/** O banner só existe se algum serviço depende de consentimento. */
export function precisaConsentimento(cliente: Pick<Cliente, 'secoes' | 'web3forms'>): boolean {
  return terceiros(cliente).some((t) => t.consentimento);
}
