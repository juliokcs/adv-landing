/**
 * Escolha do visitante sobre conteúdo de terceiros (hoje, só o mapa do
 * Google). Fica no `localStorage` do navegador, sem cookie, e cada mudança
 * é avisada pelo evento `adv:consentimento` no `document` (`detail`: a
 * escolha, ou `null` quando apagada), para que o mapa carregue na hora em que
 * o visitante aceita.
 */

export type Escolha = 'aceito' | 'recusado';

const CHAVE = 'adv:consentimento';
export const EVENTO = 'adv:consentimento';

/** Escolha gravada; `undefined` se não houver ou se o armazenamento estiver bloqueado. */
export function lerEscolha(): Escolha | undefined {
  try {
    const valor = localStorage.getItem(CHAVE);
    return valor === 'aceito' || valor === 'recusado' ? valor : undefined;
  } catch {
    return undefined;
  }
}

/** Grava (ou apaga, com `undefined`) e avisa a página. */
export function gravarEscolha(escolha: Escolha | undefined): void {
  try {
    if (escolha) localStorage.setItem(CHAVE, escolha);
    else localStorage.removeItem(CHAVE);
  } catch {
    // Armazenamento bloqueado: a escolha vale só para esta página.
  }
  // `detail` ausente vira `null` no CustomEvent; `null` aqui é "escolha apagada".
  document.dispatchEvent(new CustomEvent<Escolha | null>(EVENTO, { detail: escolha ?? null }));
}
