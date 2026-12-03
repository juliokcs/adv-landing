# adv-landing

Sistema de landing pages estáticas para advogados. Um código-base gera N sites, um por cliente, a partir de arquivos de configuração.

## Stack
Astro (estático) · CSS nativo com tokens por tema · Motion (vanilla) nos momentos memoráveis · Web3Forms · Cloudflare Pages · Fontsource. Justificativas em `docs/decisoes.md`.

## Estrutura (alvo)
```
clientes/<slug>/cliente.json   # conteúdo do cliente (schema Zod)
clientes/<slug>/fotos/
src/temas/<tema>/              # tokens.css, fontes, variantes de seção
src/secoes/                    # seções modulares, ligadas por config
src/assinatura/                # monograma, padrão gráfico, paleta (derivados do nome)
src/lib/                       # schema, carregamento do cliente, utilitários
scripts/                       # novo-cliente, build-cliente, screenshots, lint-oab
docs/                          # decisoes, checklist-oab, skills-usadas, screenshots
```

## Comandos
- `CLIENTE=<slug> npm run dev` · `npm run build -- <slug>` → `dist/<slug>/` · `npm run build:todos`
- `npm run check` (astro check + testes + lint OAB)
- `npm run a11y` (builda as 4 demos e roda `tests/a11y.spec.ts`: axe-core, teclado, movimento reduzido; `SEM_BUILD=1` reaproveita o `dist/`)
- `npm run novo-cliente` (perguntas de briefing → `clientes/<slug>/cliente.json` validado)

## Convenções
- Textos de UI e conteúdo em pt-BR; código e identificadores em português simples (`cliente`, `tema`, `secao`).
- Nada de lorem ipsum. Copy de exemplo precisa passar no `docs/checklist-oab.md`.
- Todo movimento respeita `prefers-reduced-motion`. WCAG AA obrigatório.
- Zero JS por padrão; script só em ilhas que precisam dele.
- Nenhum recurso de terceiros carrega antes do consentimento (LGPD).
- Na dúvida de gosto: a opção mais sóbria.

## OAB (Provimento 205/2021), resumo
Proibido: promessa de resultado, preço ou "consulta grátis" como chamariz, superlativos e mercantilismo ("o melhor", "ganhe sua causa"), menção a clientes ou casos. Obrigatório em todo site: nome e número da OAB/UF visíveis. Tom informativo e sóbrio. Detalhes em `docs/checklist-oab.md`.

## Fluxo de trabalho
Respostas no chat em modo caveman (pt-BR, curtas). Código, commits, issues e docs em prosa normal.
Uma issue por sessão: `gh issue view N` → branch `issue-N-slug` → implementar lendo só o necessário → build + check → commit `Closes #N` → PR/merge → comentário de 2–3 linhas na issue. Imprevistos viram issue nova. Decisões novas vão para `docs/decisoes.md` (uma linha).

## Agent skills

### Issue tracker

Issues no GitHub Issues do repo (CLI `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Vocabulário padrão: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` e `docs/adr/` na raiz. See `docs/agents/domain.md`.
