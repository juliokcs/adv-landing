/**
 * Auditoria WCAG AA das 4 demos (uma por tema), sobre o build em `dist/<slug>/`.
 *
 * - axe-core em todas as páginas (desktop) e na inicial também no estreito, com
 *   o aviso de privacidade aberto, como na primeira visita.
 * - Percurso só com teclado: pular para o conteúdo, aviso de privacidade, menu
 *   modal, `<details>` das Áreas e validação do formulário; foco visível em todo
 *   elemento alcançado pelo Tab.
 * - Movimento reduzido: nada fica escondido à espera de rolagem nem animando.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readdirSync } from 'node:fs';
import type { Server } from 'node:http';
import { join, sep } from 'node:path';
import { DEMOS } from '../scripts/demos.mjs';
import { servir } from '../scripts/servidor-estatico.mjs';

const CRITERIOS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const DESKTOP = { width: 1440, height: 900 };
const ESTREITO = { width: 390, height: 844 };

/** Caminhos de todas as páginas do site (`/`, `/privacidade/`, `/artigos/x/`...) e a `/404.html`. */
function paginas(slug: string): string[] {
  const raiz = join('dist', slug);
  return readdirSync(raiz, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('index.html'))
    .map((f) => ['', ...f.split(sep).slice(0, -1), ''].join('/'))
    .concat('/404.html')
    .sort();
}

/** Pressiona Tab até o foco cair num elemento que satisfaz `seletor`; falha depois de `limite` passos. */
async function tabAte(pagina: Page, seletor: string, limite = 200) {
  for (let i = 0; i < limite; i++) {
    await pagina.keyboard.press('Tab');
    if (await pagina.evaluate((s) => document.activeElement?.matches(s) ?? false, seletor)) return;
  }
  throw new Error(`Tab não alcançou ${seletor} em ${limite} passos.`);
}

/** Violações de WCAG A/AA, com todo `<details>` aberto para o axe ver o conteúdo recolhido. */
async function violacoes(pagina: Page) {
  await pagina.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  const { violations } = await new AxeBuilder({ page: pagina }).withTags(CRITERIOS).analyze();
  return violations.map((v) => ({
    regra: v.id,
    impacto: v.impact,
    ajuda: v.help,
    alvos: v.nodes.map((n) => `${n.target.join(' ')} ${n.failureSummary?.split('\n')[1]?.trim() ?? ''}`),
  }));
}

for (const slug of DEMOS) {
  test.describe(slug, () => {
    let servidor: Server;
    let base: string;

    test.beforeAll(async () => {
      servidor = await servir(join('dist', slug));
      const endereco = servidor.address();
      if (!endereco || typeof endereco === 'string') throw new Error('Servidor sem porta.');
      base = `http://127.0.0.1:${endereco.port}`;
    });
    test.afterAll(() => {
      servidor?.close();
    });

    test.describe('axe-core', () => {
      test.use({ reducedMotion: 'reduce' });

      for (const caminho of paginas(slug)) {
        test(`sem violações em ${caminho}`, async ({ page }) => {
          await page.setViewportSize(DESKTOP);
          await page.goto(base + caminho);
          await page.evaluate(() => document.fonts.ready);
          expect(await violacoes(page)).toEqual([]);
        });
      }

      test('sem violações na inicial em tela estreita', async ({ page }) => {
        await page.setViewportSize(ESTREITO);
        await page.goto(base + '/');
        await page.evaluate(() => document.fonts.ready);
        expect(await violacoes(page)).toEqual([]);
      });
    });

    test.describe('teclado', () => {
      test('foco visível em todo elemento alcançado pelo Tab', async ({ page }) => {
        await page.setViewportSize(DESKTOP);
        await page.goto(base + '/');
        const vistos = new Set<string>();
        for (let i = 0; i < 300; i++) {
          await page.keyboard.press('Tab');
          const foco = await page.evaluate(() => {
            const el = document.activeElement as HTMLElement | null;
            if (!el || el === document.body) return null;
            const estilo = getComputedStyle(el);
            const caixa = el.getBoundingClientRect();
            return {
              id: `${el.tagName.toLowerCase()} ${el.className} ${el.textContent?.trim().slice(0, 40)}`,
              contorno: estilo.outlineStyle !== 'none' && parseFloat(estilo.outlineWidth) >= 2,
              visivel: caixa.width > 0 && caixa.height > 0,
            };
          });
          if (!foco || vistos.has(foco.id)) break;
          vistos.add(foco.id);
          expect.soft(foco, `foco em ${foco.id}`).toMatchObject({ contorno: true, visivel: true });
        }
        expect(vistos.size).toBeGreaterThan(10);
      });

      test('pular para o conteúdo e aviso de privacidade', async ({ page }) => {
        await page.setViewportSize(DESKTOP);
        await page.goto(base + '/');
        await page.keyboard.press('Tab');
        await expect(page.locator('.pular-conteudo')).toBeFocused();
        await expect(page.locator('.pular-conteudo')).toBeInViewport();
        await page.keyboard.press('Enter');
        await expect(page.locator('#conteudo')).toBeFocused();

        const aviso = page.locator('[data-consentimento]');
        await expect(aviso).toBeVisible();
        await tabAte(page, '[data-escolha="recusado"]', 400);
        await page.keyboard.press('Enter');
        await expect(aviso).toBeHidden();
        expect(await page.evaluate(() => localStorage.getItem('adv:consentimento'))).toBe('recusado');
      });

      test('menu modal em tela estreita', async ({ page }) => {
        await page.setViewportSize(ESTREITO);
        await page.goto(base + '/');
        const abrir = page.locator('[data-menu-abrir]');
        const menu = page.locator('[data-menu]');
        await tabAte(page, '[data-menu-abrir]');
        await page.keyboard.press('Enter');
        await expect(menu).toBeVisible();
        await expect(abrir).toHaveAttribute('aria-expanded', 'true');
        // O resto da página fica inerte: dando a volta nos links, o foco só sai do
        // modal para a interface do navegador (`body` ativo), nunca para a página.
        for (let i = 0; i < 20; i++) {
          await page.keyboard.press('Tab');
          const dentro = await page.evaluate(
            () => document.activeElement === document.body || !!document.activeElement?.closest('[data-menu]'),
          );
          expect(dentro).toBe(true);
        }
        await page.keyboard.press('Escape');
        await expect(menu).toBeHidden();
        await expect(abrir).toBeFocused();
        await expect(abrir).toHaveAttribute('aria-expanded', 'false');

        // Escolher um link fecha o menu e leva à seção.
        await page.keyboard.press('Enter');
        await tabAte(page, '[data-menu] a');
        const destino = await page.evaluate(() => (document.activeElement as HTMLAnchorElement).hash);
        await page.keyboard.press('Enter');
        await expect(menu).toBeHidden();
        await expect(page).toHaveURL(new RegExp(`${destino}$`));
      });

      test('Áreas abrem e fecham pelo teclado', async ({ page }) => {
        await page.setViewportSize(DESKTOP);
        await page.goto(base + '/');
        await tabAte(page, '#areas summary', 400);
        const detalhe = page.locator('#areas details').first();
        await page.keyboard.press('Enter');
        await expect(detalhe).toHaveAttribute('open', '');
        await page.keyboard.press('Space');
        await expect(detalhe).not.toHaveAttribute('open', '');
      });

      test('formulário valida, aponta o erro e envia pelo teclado', async ({ page }) => {
        await page.setViewportSize(DESKTOP);
        await page.route('https://api.web3forms.com/**', (rota) =>
          rota.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' }),
        );
        await page.goto(base + '/');
        const form = page.locator('form[data-formulario]');
        await tabAte(page, 'form[data-formulario] [type="submit"]', 400);
        await page.keyboard.press('Enter');
        const nome = form.locator('[name="nome"]');
        await expect(nome).toBeFocused();
        await expect(nome).toHaveAttribute('aria-invalid', 'true');

        await page.keyboard.type('Ana Souza');
        await page.keyboard.press('Tab');
        await page.keyboard.type('ana@exemplo.com.br');
        await page.keyboard.press('Tab');
        await page.keyboard.press('ArrowDown');
        await tabAte(page, 'form[data-formulario] textarea');
        await page.keyboard.type('Gostaria de entender os documentos necessários.');
        await tabAte(page, 'form[data-formulario] [name="consentimento"]');
        await page.keyboard.press('Space');
        await tabAte(page, 'form[data-formulario] [type="submit"]');
        await page.keyboard.press('Enter');
        await expect(form.locator('[aria-invalid="true"]')).toHaveCount(0);
        await expect(page.locator(':focus')).toContainText(/.+/);
        expect(await page.evaluate(() => !!document.activeElement?.closest('#contato'))).toBe(true);
      });
    });

    test.describe('movimento reduzido', () => {
      test.use({ reducedMotion: 'reduce' });

      test('tudo visível sem rolar e nada animando', async ({ page }) => {
        await page.setViewportSize(DESKTOP);
        await page.goto(base + '/');
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(300);
        const escondidos = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('[data-reveal], [data-entrada]')]
            .filter((el) => {
              const e = getComputedStyle(el);
              return parseFloat(e.opacity) < 1 || (e.transform !== 'none' && e.transform !== 'matrix(1, 0, 0, 1, 0, 0)');
            })
            .map((el) => el.outerHTML.slice(0, 80)),
        );
        expect(escondidos).toEqual([]);
        const animando = await page.evaluate(() =>
          document
            .getAnimations()
            .filter((a) => a.playState === 'running')
            .map((a) => `${(a as CSSAnimation).animationName ?? 'transição'} em ${(a.effect as KeyframeEffect)?.target?.className}`),
        );
        expect(animando).toEqual([]);
        // Contadores já mostram o valor final ao entrar na tela, sem contar a partir de 0.
        for (const contador of await page.locator('[data-contador]').all()) {
          await contador.scrollIntoViewIfNeeded();
          await page.waitForTimeout(100);
          expect(await contador.textContent()).toBe(await contador.getAttribute('data-contador'));
        }
      });
    });
  });
}
