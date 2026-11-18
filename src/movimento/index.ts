import { iniciarContadores } from './contador';
import { iniciarEntrada, iniciarReveal } from './reveal';

export function movimentoReduzido(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Liga entrada, reveal e contadores da página. Com movimento reduzido não faz
 * nada além de desligar a rede de segurança: o CSS já mostra tudo estático.
 */
export function iniciarMovimento(): void {
  document.documentElement.dataset.movimento = '';
  if (movimentoReduzido() || !('IntersectionObserver' in window)) {
    document
      .querySelectorAll<HTMLElement>('[data-reveal], [data-entrada]')
      .forEach((elemento) => (elemento.dataset.revelado = ''));
    return;
  }
  iniciarEntrada();
  iniciarReveal();
  iniciarContadores();
}
