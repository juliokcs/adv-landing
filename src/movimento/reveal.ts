import { atrasoEscalonado } from './calculos';

/** Marca o elemento como revelado com o atraso dado; o CSS faz a transição. */
function revelar(elemento: HTMLElement, atrasoMs: number): void {
  if (atrasoMs > 0) {
    elemento.style.setProperty('--reveal-atraso', `${atrasoMs}ms`);
    // Sem isso o atraso valeria também para transições futuras (ex.: hover).
    elemento.addEventListener(
      'transitionend',
      () => elemento.style.removeProperty('--reveal-atraso'),
      { once: true },
    );
  }
  elemento.dataset.revelado = '';
}

/**
 * Revela `[data-reveal]` ao entrar na viewport. Os itens de um mesmo lote do
 * IntersectionObserver chegam em ordem de DOM e recebem atraso escalonado.
 */
export function iniciarReveal(raiz: ParentNode = document): void {
  const elementos = [...raiz.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revelado])')];
  if (elementos.length === 0) return;

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas
        .filter((entrada) => entrada.isIntersecting)
        .forEach((entrada, indice) => {
          observador.unobserve(entrada.target);
          revelar(entrada.target as HTMLElement, atrasoEscalonado(indice));
        });
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  elementos.forEach((elemento) => observador.observe(elemento));
}

/**
 * Entrada da carga da página: `[data-entrada="N"]` aparece na ordem N
 * (ausente vale 0), com passo maior que o do scroll.
 */
export function iniciarEntrada(raiz: ParentNode = document): void {
  const elementos = [...raiz.querySelectorAll<HTMLElement>('[data-entrada]:not([data-revelado])')];
  if (elementos.length === 0) return;

  // Dois quadros: garante que o estado oculto foi pintado, senão não há transição.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      for (const elemento of elementos) {
        const ordem = Number.parseInt(elemento.dataset.entrada ?? '', 10);
        revelar(elemento, atrasoEscalonado(Number.isNaN(ordem) ? 0 : ordem, 120, 8));
      }
    }),
  );
}
