# Decisões

Uma linha por decisão. Formato: `AAAA-MM-DD · decisão · motivo`.

## Stack (issue #1, aprovada em 2026-11-18)

### Comparativo de geradores
| Critério | **Astro** | Next.js (export estático) | Eleventy (11ty) | Hugo |
|---|---|---|---|---|
| Custo de hospedagem | Grátis (HTML estático) | Grátis no modo estático; recursos de servidor puxam para Vercel pago | Grátis | Grátis |
| Curva de aprendizado | Baixa: HTML + componentes `.astro` | Média/alta: React, App Router, armadilhas do export | Baixa, mas o projeto é montado à mão | Média: templates Go são pouco ergonômicos |
| Performance (JS enviado) | Zero JS por padrão; ilhas só onde precisa | Runtime React em toda página (~80 KB+) | Zero JS | Zero JS |
| Lighthouse ≥ 95 | Natural | Exige esforço | Natural | Natural |
| Imagens AVIF/WebP | Nativo (`astro:assets` + sharp) | `next/image` não otimiza no export estático | Plugin `eleventy-img` | Nativo |
| Conteúdo tipado por cliente | Content Collections + Zod (valida o JSON no build) | Manual | Manual | Front matter sem tipagem |
| Ecossistema e maturidade | Grande e ativo, docs excelentes, adotado por agências | O maior, mas centrado em apps | Estável, comunidade menor | Maduro, comunidade menor no front |
| Deploy | Qualquer host estático; adaptadores oficiais | Melhor na Vercel | Qualquer host estático | Qualquer host estático |
| N sites a partir de configs | Simples: `CLIENTE=<slug> astro build` | Possível | Possível | Possível |

**Escolha: Astro.** Une zero JS por padrão, otimização de imagens nativa e validação tipada do conteúdo de cada cliente, com a menor curva para um dev solo. Next.js pesa demais para landings estáticas. 11ty e Hugo empatam em performance, mas não validam o JSON do cliente nem otimizam imagens com o mesmo conforto.

### Demais escolhas
| Tema | Escolha | Alternativas consideradas | Motivo |
|---|---|---|---|
| Estilos | CSS nativo moderno (custom properties, `@layer`, container queries) com estilos escopados do Astro | Tailwind v4, UnoCSS | Os temas precisam diferir em estrutura e tipografia, não só em cor. Tokens por tema e CSS escopado deixam isso explícito, sem dependência a mais. |
| Animação | CSS + `IntersectionObserver`; [Motion](https://motion.dev) (vanilla, ~5 KB) só nos momentos memoráveis | GSAP, AOS | Motion é leve, mantido e documentado. Tudo passa por `prefers-reduced-motion`. |
| Formulário | [Web3Forms](https://web3forms.com): grátis até 250 envios/mês, sem backend, uma chave por cliente, honeypot | Formspree (50/mês grátis), Netlify Forms (prende ao Netlify) | Plano grátis maior e independente do host. Fallback para WhatsApp e e-mail. |
| Hospedagem | Cloudflare Pages, um projeto por cliente | Netlify, Vercel, GitHub Pages | Banda ilimitada no plano grátis, domínio próprio e HTTPS automáticos, deploy por `wrangler` ou Git. |
| Fontes | Fontsource (self-hosted, `font-display: swap`, subset latin) | Google Fonts CDN | Performance e LGPD: sem requisição a terceiros. |
| Mapa | Fachada estática que só carrega o iframe do Google Maps no clique | Iframe direto, Leaflet | Sem cookies de terceiros antes do consentimento e sem custo de performance. |
| Validação de conteúdo | Zod no schema + lint de termos vedados pela OAB no build | Revisão manual | Barra copy fora da regra antes do deploy. |
| Qualidade | `astro check`, Vitest, Playwright (screenshots), Lighthouse CI | — | Ferramentas padrão de mercado e gratuitas. |

## Registro
- 2026-11-18 · Cada cliente vive em `clientes/<slug>/cliente.json` com as fotos em `clientes/<slug>/fotos/` · fotos precisam ficar junto do JSON (o briefing sugeria `clientes/<slug>.json`).
- 2026-11-18 · Depoimentos desligados por padrão (`depoimentos.ativo: false`) · o Provimento 205/2021 restringe menção a clientes e resultados; só ligar com autorização expressa e texto revisado.
- 2026-11-18 · Na dúvida de gosto, prevalece a opção mais sóbria · regra do briefing.
- 2026-11-18 · Stack aprovada pelo usuário · issue #1.
- 2026-11-18 · Mensagens de validação do `cliente.json` com mapa de erros próprio em pt-BR · o locale `pt` do Zod 4 é português europeu ("Demasiado pequeno").
- 2026-11-18 · Seção ligada em `secoes` sem conteúdo correspondente reprova o build; `depoimentos` também exige `depoimentos.ativo = true` · evita bloco vazio e depoimento publicado por engano.
- 2026-11-18 · Schema ganhou `email`, `telefone`, `trajetoria`, `etapas` e `diferenciais` além dos campos listados na issue #3 · são o conteúdo das seções de contato, linha do tempo, "como funciona" e diferenciais.
- 2026-11-18 · CNPJ é opcional e aceita o formato alfanumérico da Receita (2026) · advogado pessoa física não tem CNPJ.
- 2026-11-18 · `site` (https) é obrigatório no `cliente.json` e vira o `site` do Astro; o build roda `astro build` uma vez por cliente com `CLIENTE` e `outDir` em `dist/<slug>/` · issue #4; `npm run build` sem slug gera todos.
- 2026-11-18 · Monograma usa alfabeto próprio de traço único (paths com stroke, viewBox 100 × 100) e iniciais do primeiro e do último nome, ignorando partículas e "Advogados"/"Associados" · permite animar o desenho, servir de favicon e não depende de fonte de terceiros.
- 2026-11-18 · Padrão de fundo é um ladrilho SVG pequeno aplicado como `mask-image` (data URI) sobre `currentColor`, opacidade 0,06, famílias `filetes`/`grade`/`losangos`/`ondas` (uma por tema) e hash do nome compartilhado em `src/assinatura/semente.ts` · cor segue o tema sem DOM extra nem `id` duplicado, e o mesmo hash alimenta monograma, padrão e paleta.
- 2026-11-18 · Paleta derivada em OKLCH com conversão própria (sem dependência) e saída em hex; tom sem contraste é corrigido só na luminosidade (busca binária até o AA), e todo par de texto sai com ≥ 4,5:1, inclusive o destaque, que serve de texto e de preenchimento com texto na cor do fundo · contraste é medido no hex final, a marca mantém o matiz e uma regra única é a opção mais sóbria; tema com fundo sem nenhum tom possível reprova o build.
- 2026-11-18 · Fontes entram por `src/lib/fontes.ts`: `@font-face` gerado com só o arquivo woff2 do subset latin (importado com `?url`) e a mesma URL no preload; par neutro Source Serif 4 + Inter até cada tema definir o seu · os CSS do Fontsource declaram todos os subsets, e preload só é aproveitado quando a URL bate exatamente.
- 2026-11-18 · Ordem das camadas CSS (`reset, tokens, base, tema, secoes, utilitarios`) declarada no `<style>` inline, primeiro do `<head>` · o bundle pode juntar o CSS de componentes antes do `base.css`, e a primeira menção a uma camada fixa a ordem.
- 2026-11-18 · Título e descrição derivados do cliente (`nome · Advocacia em cidade/UF`; manifesto ou bio cortados em 160 caracteres), sem campo de SEO no schema · evita duplicar conteúdo e mantém o tom informativo; OG sem imagem até haver retrato processado.
- 2026-11-18 · Reveal e entrada são transições CSS disparadas por atributo (`data-revelado`), com IntersectionObserver e atraso escalonado por lote; o estado oculto só existe com `@media (scripting: enabled)` e movimento permitido, e uma animação de segurança mostra tudo após 3 s se o script não rodar · conteúdo nunca depende de JS e o reveal não precisa de biblioteca.
- 2026-11-18 · Motion entra só por `src/movimento/motion.ts`, importado sob demanda e re-exportando apenas o necessário (`animateValue` no contador, ~8 KB gzip) · o import dinâmico do pacote inteiro trazia ~64 KB gzip.
- 2026-11-18 · Seção que usa `data-reveal`, `data-entrada` ou `data-contador` renderiza `<Movimento />` (CSS + script juntos) · página sem movimento não carrega JS, e o CSS que esconde nunca chega sem o script que revela.
- 2026-11-18 · `npm run novo-cliente` valida cada resposta com o pedaço correspondente do schema (`validarCampo`) e repete a pergunta; lógica em `src/lib/novo-cliente.ts`, importada pelo script `.mjs` direto em TypeScript (Node 22.18+), e `--de-planilha` fica para a #46 · erro aparece na hora, sem duplicar regra de validação nem precisar de etapa de compilação.
- 2026-11-18 · Tema e seções chegam ao build por módulos virtuais (`virtual:adv/tema`, `virtual:adv/secoes`) gerados por um plugin Vite em `src/temas/index.ts`, com variante de seção por convenção de arquivo (`src/temas/<tema>/secoes/<secao>.astro` antes de `src/secoes/<secao>.astro`) · o Astro empacota o CSS de todo componente alcançável por import, inclusive dinâmico; só import estático do que o cliente ligou garante que seção desligada e tema não usado não emitam CSS.
- 2026-11-18 · A paleta do cliente entra no `<style>` inline na camada `tema`, e o `tokens.css` de cada tema não define cores · os valores neutros de `base.css` vêm depois na mesma camada `tokens`, e cor fora da paleta escaparia da correção de contraste AA.
- 2026-11-18 · Clássico Editorial usa Cormorant Garamond (títulos) e Newsreader (texto), papel `#f8f4ea`, tinta `#1b1a1f` e destaque dourado com matiz do nome restrito a 70°–95° (`TokensPaleta.destaque.matiz`); o par neutro Source Serif 4 + Inter saiu do projeto · serifa de livro nos dois papéis é o que diferencia o tema, e a faixa mantém o dourado sem perder a variação por cliente.
- 2026-11-18 · O monograma do hero se desenha só com CSS (`stroke-dashoffset` sobre `pathLength="1"`, ordem por `--i`), com espessura em unidades do viewBox · zero JS no hero; `vector-effect: non-scaling-stroke` quebra o tracejado normalizado.
- 2026-11-18 · Contemporâneo Minimal usa uma grotesca só (Schibsted Grotesk), fundo `#f5f5f3`, texto `#161616` e o destaque (matiz do nome no círculo inteiro) só no botão principal · tamanho e peso fazem a hierarquia; a cor aparecer uma vez por tela é o que torna o tema monocromático.
- 2026-11-18 · A revelação por linha da tese separa as palavras no build e usa um script curto (`linhas.ts`) que só agrupa por `offsetTop` depois das fontes (no máximo 600 ms) e dispara a animação CSS; sem script ou com movimento reduzido, a tese aparece direto · as quebras de linha dependem da largura e da fonte, então só o navegador sabe onde caem; Motion seria peso sem ganho.
- 2026-11-18 · Institucional Premium usa IBM Plex Sans (uma família, números tabulares), papel `#f4f5f7`, tinta `#141a26` e destaque na faixa dos azuis (235°–265°), de onde a primária herda o azul-noite que pinta o hero inteiro · o matiz restrito garante o azul-noite sem mudar o gerador de paleta; botões se invertem dentro do hero para manter o contraste.
- 2026-11-18 · A faixa de números do hero só mostra fatos de estrutura derivados do `cliente.json` (anos desde o primeiro marco da trajetória, áreas, sócios pelo cargo e tamanho da equipe), calculados no build em `src/temas/institucional-premium/numeros.ts` · número de resultado ou de clientes fere o Provimento 205/2021, e campo novo no schema só para isso duplicaria o que a trajetória e a equipe já dizem.
- 2026-11-18 · Fotos do cliente entram por um terceiro módulo virtual (`virtual:adv/fotos`), com import estático só dos arquivos citados no `cliente.json` (retrato, escritório e equipe), resolvidos e checados no build por `src/lib/fotos.ts`; o `<Picture>` do `astro:assets` gera AVIF/WebP · `import.meta.glob` na pasta, mesmo preguiçoso, publicava em `dist/` o original de toda foto da pasta, inclusive as que o cliente não escolheu mostrar.
- 2026-11-18 · Humano e Próximo usa Fraunces (arquivo com tamanho óptico) no manifesto e Source Sans 3 no texto, papel `#fbf6ef`, tinta `#2b211b` e destaque entre terracota e ocre (30°–60°); retrato em arco com sépia leve e véu do destaque em `soft-light`, e o monograma no arco quando não há foto · o arco e a serifa macia dão a proximidade sem ilustração, e o véu liga qualquer foto à paleta do cliente.
- 2026-11-18 · Cabeçalho único (`src/secoes/Cabecalho.astro`), fixo no topo, com visual por tokens `--cabecalho-*` no `tokens.css` de cada tema e links só das seções renderizadas (`src/lib/navegacao.ts`); o menu estreito é um `<dialog>` modal aberto por `command="show-modal"`, e o script só sincroniza `aria-expanded`, fecha ao escolher um link e cobre navegador sem invoker commands · o dialog modal já prende o foco, fecha com Esc e devolve o foco sem código próprio; estrutura igual nos temas evita quatro cópias do menu, e tema não usado não emite CSS. Heróis descontam `--altura-cabecalho` da tela cheia, e Minimal e Institucional deixaram de repetir nome e monograma logo abaixo do cabeçalho.
- 2026-11-18 · Seção "Sobre" única (`src/secoes/sobre.astro`, minúsculo como pede o resolvedor de seções) com linha do tempo em `<ol>` e visual por tokens `--sobre-*` em cada tema; o único número animado é "anos de trajetória, desde AAAA", contado do marco mais antigo por `tempoDeTrajetoria` (`src/lib/trajetoria.ts`), também usado na faixa do Institucional · "anos de atuação" seria impreciso quando o primeiro marco é a graduação, e um só helper mantém hero e Sobre com o mesmo número.
