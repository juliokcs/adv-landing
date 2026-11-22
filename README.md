# adv-landing

Sistema de landing pages estáticas para advogados e escritórios de advocacia. Um só código-base gera um site por cliente: o conteúdo de cada um fica em `clientes/<slug>/cliente.json`, validado no build, e o visual sai de um de quatro temas, com monograma, padrão gráfico e paleta derivados do nome do cliente.

Todo site sai em conformidade com o Provimento 205/2021 da OAB (lint no `check`), WCAG AA, zero JS por padrão e nada de terceiros antes do consentimento (LGPD).

- Contexto e convenções: [`CLAUDE.md`](CLAUDE.md)
- Decisões e justificativas: [`docs/decisoes.md`](docs/decisoes.md)
- Regras da OAB em itens verificáveis: [`docs/checklist-oab.md`](docs/checklist-oab.md)
- Deploy em detalhe: [`docs/deploy.md`](docs/deploy.md)
- Como criar um tema: [`docs/temas.md`](docs/temas.md)

## Requisitos

- Node.js 22.18 ou mais novo (os scripts importam TypeScript direto)
- `npm install`
- Para screenshots, Lighthouse e testes de acessibilidade: `npx playwright install chromium`

## Temas

| Tema | Para quem | Demo |
|---|---|---|
| **Clássico Editorial** (`classico-editorial`)<br>Cormorant Garamond e Newsreader, papel creme, destaque em tinta de gráfica (bordô, ouro, verde-garrafa ou azul-tinta) e três composições de hero escolhidas pelo nome. | Advocacia tradicional, empresarial, criminal. | `helena-prado`<br>[![Clássico Editorial](docs/screenshots/helena-prado-tela.png)](docs/screenshots/helena-prado-desktop.png) |
| **Contemporâneo Minimal** (`contemporaneo-minimal`)<br>Uma grotesca só (Schibsted Grotesk), fundo quase branco e a cor de destaque uma vez por tela. | Advocacia consultiva e trabalhista, público mais jovem. | `livia-saraiva`<br>[![Contemporâneo Minimal](docs/screenshots/livia-saraiva-tela.png)](docs/screenshots/livia-saraiva-desktop.png) |
| **Institucional Premium** (`institucional-premium`)<br>IBM Plex Sans, hero em azul-noite, faixa de números de estrutura e quadro societário. | Escritórios com sócios e equipe. | `bastos-arruda-lemos`<br>[![Institucional Premium](docs/screenshots/bastos-arruda-lemos-tela.png)](docs/screenshots/bastos-arruda-lemos-desktop.png) |
| **Humano e Próximo** (`humano-proximo`)<br>Fraunces e Source Sans 3, tons de terracota a ocre, retrato em arco e etapas como caminho. | Família, previdenciário, atendimento a pessoas físicas. | `marina-tavares`<br>[![Humano e Próximo](docs/screenshots/marina-tavares-tela.png)](docs/screenshots/marina-tavares-desktop.png) |

Clique na imagem para ver a página inteira. Há também a versão mobile de cada demo em `docs/screenshots/<slug>-mobile.png`.

### Trocar o tema de um cliente

Mude o campo `tema` no `cliente.json` para um dos quatro nomes acima e rode o build. Conteúdo e seções continuam os mesmos; tipografia, composição e paleta mudam. A paleta é recalculada a partir do nome dentro da faixa de cores do tema novo, a não ser que `cores.primaria` ou `cores.destaque` estejam fixados no arquivo.

### Criar um tema novo

O passo a passo, a lista de tokens e o checklist de saída estão em [`docs/temas.md`](docs/temas.md).

## Cliente novo

Com o Claude Code, a skill do projeto `nova-landing-advogado` (`.claude/skills/`) faz o percurso inteiro a partir do briefing em texto ou da planilha: escolhe o tema, escreve o `cliente.json` dentro do checklist OAB, roda lint, build e screenshots e lista o que ficou pendente com o cliente. À mão, há dois caminhos. Os dois terminam num `clientes/<slug>/cliente.json` já validado pelo schema (`src/lib/schema.ts`).

### Pelo terminal

```sh
npm run novo-cliente
```

O script faz as perguntas do briefing uma a uma e valida cada resposta na hora. Enter aceita a sugestão entre colchetes; Ctrl+C cancela sem gravar nada. Para as áreas mais comuns (trabalhista, família, empresarial, criminal, previdenciário), ele sugere resumo, descrição, etapas e FAQ da biblioteca em `src/conteudo/areas/`, já revisados contra o Provimento 205/2021.

### Pela planilha

1. Envie ao cliente a planilha [`docs/entregaveis/briefing-cliente.xlsx`](docs/entregaveis/briefing-cliente.xlsx). A aba **Instruções** explica o preenchimento; campos obrigatórios estão marcados e tema, UF e seções têm lista suspensa.
2. Com a planilha preenchida de volta:

   ```sh
   npm run novo-cliente -- --de-planilha caminho/da/planilha.xlsx
   ```

   O script lê as abas, valida tudo de uma vez e lista cada problema com a aba e a linha. Sem erros, grava o `cliente.json`.

### Depois do `cliente.json`

1. **Fotos:** coloque em `clientes/<slug>/fotos/` os arquivos citados em `fotos` e `equipe[].foto` (JPG, PNG, WebP ou AVIF). O build gera AVIF e WebP; só os arquivos citados vão para o site.
2. **Artigos (opcional):** um Markdown por artigo em `clientes/<slug>/artigos/<arquivo>.md`, com frontmatter `titulo`, `resumo` e `data` (e `atualizado`, `autor` opcionais). Sem nenhum artigo, a seção some da página e do menu.
3. **Seções:** a lista `secoes` liga e ordena as seções. Cabeçalho, rodapé e política de privacidade entram sempre.
4. **Formulário de contato:** só aparece com o campo `web3forms` (access key do painel do Web3Forms). Sem ele, a seção de contato mostra WhatsApp, e-mail e telefone.
5. **Depoimentos:** desligados por padrão. Só ligue com autorização expressa registrada em cada item; o build recusa texto que mencione resultado.
6. Rode `CLIENTE=<slug> npm run dev`, confira, e depois `npm run check`.

## Desenvolvimento e build

| Comando | O que faz |
|---|---|
| `CLIENTE=<slug> npm run dev` | Servidor local com o site do cliente. |
| `npm run build -- <slug>` | Gera `dist/<slug>/`, pronto para qualquer host estático. |
| `npm run build:todos` | Gera todos os clientes de `clientes/`. |
| `npm run check` | `astro check`, testes (Vitest) e lint OAB de todos os clientes. Precisa passar antes de qualquer commit. |
| `npm run planilha` | Regera `docs/entregaveis/briefing-cliente.xlsx` a partir do schema, da biblioteca de áreas e do checklist OAB. |
| `npm run guia-de-marca` | Gera `docs/entregaveis/guia-de-marca.pdf` e `.docx` a partir das 4 demos (rode `npm run screenshots` antes se os temas mudaram). |
| `npm run proposta` | Gera o modelo editável `docs/entregaveis/proposta-comercial.docx` (campos a preencher em amarelo). |
| `npm run lint-oab` | Só o lint OAB: erro para propaganda vedada, aviso para termo que também aparece em texto técnico. |
| `npm run screenshots` | Builda e captura desktop (1440px) e mobile (390px) de todos os clientes em `docs/screenshots/`. Aceita slugs: `npm run screenshots -- <slug> ...`. |
| `npm run lighthouse` | Lighthouse CI nas 4 demos, mobile, mínimo de 95 nas quatro categorias. |
| `npm run a11y` | Builda as 4 demos e roda axe-core, percurso por teclado e movimento reduzido. `SEM_BUILD=1` reaproveita o `dist/`. |

Os clientes `exemplo` e `tomas-reis` existem só para testes e nunca são publicados.

## Deploy

Cada cliente é um projeto próprio no Cloudflare Pages, publicado pelo GitHub Actions (`.github/workflows/deploy.yml`).

1. Uma vez por repositório: crie os secrets `CLOUDFLARE_ACCOUNT_ID` e `CLOUDFLARE_API_TOKEN` (permissão **Cloudflare Pages → Edit**).
2. No `cliente.json`, adicione `"cloudflare": "adv-<slug>"` e ajuste `site` para o endereço definitivo (`https://adv-<slug>.pages.dev` enquanto não houver domínio).
3. Faça push na `main`. O workflow publica só os clientes afetados: a pasta do cliente que mudou, ou todos se mudou código compartilhado.
4. Para publicar à mão: `gh workflow run deploy.yml -f cliente=<slug>` (ou `cliente=todos`).

Domínio próprio, DNS no Registro.br e como tirar um cliente do ar estão em [`docs/deploy.md`](docs/deploy.md).

## Estrutura

```
clientes/<slug>/cliente.json   conteúdo do cliente (schema Zod)
clientes/<slug>/fotos/         fotos citadas no cliente.json
clientes/<slug>/artigos/       artigos em Markdown
src/temas/<tema>/              tokens, fontes e variantes de seção de cada tema
src/secoes/                    seções comuns, ligadas pela lista `secoes`
src/assinatura/                monograma, padrão gráfico e paleta derivados do nome
src/conteudo/areas/            textos-base revisados por área de atuação
src/lib/                       schema, carregamento do cliente, lint OAB, SEO, utilitários
scripts/                       novo-cliente, build, screenshots, lighthouse, lint OAB, deploy
docs/                          decisões, checklist OAB, deploy, screenshots, entregáveis
tests/                         testes de acessibilidade (Playwright)
```
