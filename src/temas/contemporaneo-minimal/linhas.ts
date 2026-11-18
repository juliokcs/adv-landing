/**
 * Revelação por linha: numera cada `.palavra` pela linha em que caiu (`--linha`)
 * e marca o elemento com `data-linhas`, o que dispara a animação no CSS.
 * Espera as fontes, porque são elas que decidem onde cada linha quebra, mas
 * não mais que `limiteMs`, para não atrasar a tese.
 */
export async function revelarPorLinha(elemento: HTMLElement, limiteMs = 600): Promise<void> {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, limiteMs))]);

  let linha = -1;
  let topo = Number.NEGATIVE_INFINITY;
  for (const palavra of elemento.querySelectorAll<HTMLElement>('.palavra')) {
    // Tolerância de meio corpo: palavras da mesma linha podem variar alguns pixels.
    if (palavra.offsetTop > topo + palavra.offsetHeight / 2) {
      linha += 1;
      topo = palavra.offsetTop;
    }
    palavra.style.setProperty('--linha', String(linha));
  }
  elemento.dataset.linhas = String(linha + 1);
}
