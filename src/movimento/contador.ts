import { formatarContador, lerAlvoContador } from './calculos';

const DURACAO_MS = 1600;

/**
 * Anima `[data-contador]` de 0 ao valor quando metade do número está visível.
 * O Motion só é baixado se a página tiver contador, e já no início, para não
 * atrasar a animação. Sem JS, o texto do HTML já é o valor final.
 */
export function iniciarContadores(raiz: ParentNode = document): void {
  const elementos = [...raiz.querySelectorAll<HTMLElement>('[data-contador]')];
  if (elementos.length === 0) return;

  const motion = import('./motion');

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        observador.unobserve(entrada.target);
        void animarContador(entrada.target as HTMLElement, motion);
      }
    },
    { threshold: 0.5 },
  );
  elementos.forEach((elemento) => observador.observe(elemento));
}

async function animarContador(
  elemento: HTMLElement,
  motion: Promise<typeof import('./motion')>,
): Promise<void> {
  const alvo = lerAlvoContador(elemento.dataset.contador);
  if (!alvo) return;

  const { animateValue } = await motion;
  const textoFinal = elemento.textContent;
  // Reserva a largura do valor final: o número crescendo não empurra o texto ao lado.
  elemento.style.minInlineSize = `${elemento.getBoundingClientRect().width}px`;

  await animateValue({
    keyframes: [0, alvo.valor],
    duration: DURACAO_MS,
    ease: [0.22, 1, 0.36, 1],
    onUpdate: (valor: number) => {
      elemento.textContent = formatarContador(valor, alvo.casas);
    },
  });
  // Devolve o texto do HTML (pode ter formatação que o contador não reproduz).
  elemento.textContent = textoFinal;
}
