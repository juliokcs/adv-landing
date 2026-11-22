# Skills — inventário e uso

Levantamento feito em 2026-11-18. Fontes: usuário (`~/.claude/skills`), plugins (`superpowers`, `frontend-design`, `claude-seo`, `marketing-skills`, `anthropic-skills`) e nativas do Claude Code. Skill própria do projeto: `nova-landing-advogado` (`.claude/skills/`), que leva um briefing em texto ou planilha até o site buildado, com lint OAB e screenshots.

Legenda: ✅ usar · ➖ opcional/pontual · ❌ não se aplica. As tabelas abaixo são o plano de 2026-11-18; o uso real está em [Fechamento](#fechamento-2026-11-22).

## Design e frontend
| Skill | Uso | Etapa / motivo |
|---|---|---|
| frontend-design (e `frontend-design:frontend-design`) | ✅ | M2: direção estética, tipografia e paleta de cada tema. Ler antes de qualquer tela. |
| design-taste-frontend | ✅ | M2/M3: anti-template, momentos memoráveis, gate final de acabamento. |
| ui-ux-pro-max | ✅ | M2: pares tipográficos, paletas e presets de movimento; M3: padrões de UX das seções. |
| web-design-guidelines | ✅ | M5: auditoria de UI, acessibilidade e boas práticas. |
| dataviz | ❌ | Não há gráficos; números animados da trajetória não são visualização de dados. |

## Navegador e QA
| Skill | Uso | Etapa / motivo |
|---|---|---|
| playwright-cli | ✅ | M5: script de screenshots desktop/mobile em `docs/screenshots/` e testes de fumaça. |
| claude-in-chrome / anthropic-skills:chrome-browser | ✅ | M2–M5: abrir cada demo, revisar como diretor de arte, testar formulário e teclado. |
| anthropic-skills:built-in-browser | ➖ | Alternativa ao Chrome se a extensão não estiver conectada. |
| anthropic-skills:computer-use | ❌ | O navegador cobre a necessidade; controle de desktop é desnecessário. |
| run | ➖ | Subir `astro dev`/`preview` quando for preciso ver uma mudança. |

## SEO e conteúdo
| Skill | Uso | Etapa / motivo |
|---|---|---|
| claude-seo:seo-schema / marketing-skills:schema-markup | ✅ | M4: JSON-LD `LegalService` / `Attorney`. |
| claude-seo:seo-local / marketing-skills:local-seo-manager | ✅ | M4: SEO local, consistência de NAP (nome/endereço/telefone). |
| claude-seo:seo-sitemap | ✅ | M4: sitemap e robots.txt. |
| claude-seo:seo-technical / seo-performance | ✅ | M5: Core Web Vitals e auditoria técnica antes do Lighthouse. |
| claude-seo:seo-images | ➖ | M5: conferir alt text e formatos AVIF/WebP. |
| claude-seo:seo-page / seo-audit | ➖ | M5: auditoria final de uma demo publicada. |
| claude-seo:seo-geo / seo-agentic | ➖ | M5: robots para crawlers de IA, se houver tempo. |
| marketing-skills:copywriting | ✅ | M4: tese de valor e microcopy, sempre filtrados pelo checklist OAB. |
| marketing-skills:copy-editing / content-humanizer | ✅ | M4: revisão dos textos de exemplo (tom sóbrio, sem cara de IA). |
| marketing-skills:form-cro | ✅ | M3: formulário de contato (campos mínimos, estados). |
| marketing-skills:brand-guidelines | ✅ | M6: estrutura do Guia de Marca e Uso. |
| marketing-skills:page-cro | ➖ | M3: hierarquia do CTA, mas sem táticas mercantilistas vedadas pela OAB. |
| marketing-skills:pricing-strategy | ➖ | M6: estrutura de pacotes da proposta comercial (preço é da proposta, nunca da landing). |
| claude-seo (demais: backlinks, cluster, dataforseo, ecommerce, hreflang, maps, drift, google, sxo, flow, competitor-pages, programmatic, content-brief, plan, image-gen) | ❌ | São para sites em produção com dados reais, e-commerce, multilíngue ou exigem APIs pagas. |
| marketing-skills (demais: ads, email, cold-email, social, popup, paywall, referral, launch, ASO, A/B, analytics etc.) | ❌ | Fora do escopo. Publicidade ativa e captação também esbarram no Provimento 205/2021. |

## Documentos
| Skill | Uso | Etapa / motivo |
|---|---|---|
| anthropic-skills:docx | ✅ | M6: proposta comercial modelo (editável). |
| anthropic-skills:pdf | ✅ | M6: Guia de Marca e Uso em PDF. |
| anthropic-skills:xlsx | ✅ | M6: planilha de briefing/onboarding com os campos do `cliente.json`. |
| anthropic-skills:pptx | ❌ | Ninguém pediu apresentação. |
| anthropic-skills:docs / Claude Docs | ❌ | Os entregáveis são arquivos locais; não vou criar docs na nuvem. |

## Processo (superpowers)
| Skill | Uso | Etapa / motivo |
|---|---|---|
| superpowers:using-superpowers | ✅ | Toda sessão: checar skills antes de agir. |
| caveman (plugin `caveman@caveman`) | ✅ | Toda sessão: respostas no chat curtas para economizar tokens. Não se aplica a código, commits, issues e docs, que ficam em prosa normal. |
| caveman-commit / caveman-review / caveman-compress | ➖ | Mensagens de commit curtas, revisão de PR e compressão do `CLAUDE.md` se ele crescer. |
| superpowers:brainstorming | ➖ | O briefing já está detalhado. A aprovação da issue #1 cumpre o papel de gate de design. Usar antes de cada tema (M2) para fechar a direção. |
| superpowers:writing-plans | ➖ | O plano vive nas issues. Usar só se uma issue crescer demais. |
| superpowers:test-driven-development | ✅ | M1: schema do cliente, gerador de assinatura (hash → monograma/padrão/paleta) e lint OAB têm lógica testável. |
| superpowers:systematic-debugging | ✅ | Em qualquer bug ou build quebrado. |
| superpowers:verification-before-completion | ✅ | Antes de fechar cada issue: build, check e testes rodados de verdade. |
| superpowers:requesting-code-review / code-review | ➖ | PRs não triviais (schema, assinatura, formulário). |
| superpowers:finishing-a-development-branch | ✅ | Fechamento do ciclo branch → PR/merge. |
| superpowers:using-git-worktrees / subagent-driven-development / dispatching-parallel-agents / executing-plans | ❌ | Uma issue por sessão, em série, como pedido. Paralelizar gastaria mais tokens. |
| superpowers:writing-skills + anthropic-skills:skill-creator | ✅ | M6: criar `nova-landing-advogado`. |
| superpowers:diagnosing-superpowers | ❌ | Só para diagnosticar sessões problemáticas. |
| simplify | ➖ | Limpeza depois de M3. |
| security-review | ➖ | M5: formulário, terceiros e headers. |

## Nativas e utilitárias que não se aplicam
| Skill | Motivo |
|---|---|
| remotion-* (13 skills) | Vídeo programático; fora do escopo. |
| claude-api | O projeto não usa LLM. |
| find-skills | O inventário acima cobre o necessário. |
| update-config, fewer-permission-prompts, keybindings-help, statusline-setup | Configuração do Claude Code; usar só se o usuário pedir. |
| loop, schedule | Nenhuma tarefa recorrente. |
| init | O `CLAUDE.md` é escrito à mão, curto, por exigência do briefing. |
| plugin-authoring, deep-research, google-workspace, import-memory, morning | Não relacionadas. |

## Fechamento (2026-11-22)

### Uso real

Levantado nas transcrições das sessões do Claude Code deste repositório: cada chamada de skill atribuída à issue em andamento. Sessões cujas transcrições não existem mais ficam de fora, então uma skill pode ter sido usada em mais issues do que as listadas.

| Skill | Usada em | Observação |
|---|---|---|
| frontend-design | #5, #11, #16, #18, #41, #95 | Monograma, contrato de tema, cabeçalho, Áreas, prova de unicidade e composições próprias de Clássico e Minimal. |
| design-taste-frontend | #12, #37 | Direção do Clássico Editorial e revisão de diretor de arte. |
| ui-ux-pro-max | #9 | Presets de movimento. |
| superpowers:test-driven-development | #5, #10, #11, #28 | Monograma, `novo-cliente`, registro de temas e lint OAB. |
| playwright-cli | #30, #36 | Banner LGPD e script de screenshots. |
| claude-in-chrome | #32, #35 | Revisão no navegador das demos 1 e 4. |
| anthropic-skills:xlsx | #46 | Planilha de briefing. |
| anthropic-skills:docx | #47, #110 | Guia de Marca e item de tema exclusivo na proposta (validação XSD). |
| superpowers:writing-skills | #49 | Skill `nova-landing-advogado`. |
| superpowers:using-superpowers, caveman | Toda sessão | Carregadas pelo hook de início de sessão, não pela ferramenta de skills. |

Planejadas e não invocadas como skill (o trabalho foi feito, sem carregar a skill):

- **claude-seo:seo-schema, seo-local, seo-sitemap, seo-technical, seo-performance, seo-images** (#31, #42): JSON-LD, sitemap e robots seguiram a documentação do schema.org e do Astro; o Lighthouse CI (`npm run lighthouse`) mede o resultado, hoje 99–100 nas quatro categorias.
- **web-design-guidelines** (#37–#40, #43): a auditoria AA virou teste automatizado (`npm run a11y`, axe-core, teclado e movimento reduzido).
- **marketing-skills:copywriting, copy-editing, content-humanizer, form-cro, brand-guidelines, pricing-strategy** (#25, #27, #29, #32–#35, #47, #48, #110): a copy foi escrita e revisada contra o `docs/checklist-oab.md` e o lint OAB, que é o filtro que importa para advocacia.
- **anthropic-skills:pdf** (#47): o PDF do Guia sai do renderizador próprio em `scripts/documentos/`.
- **anthropic-skills:skill-creator** (#49): substituída por `superpowers:writing-skills`, que cobre o mesmo processo.
- **superpowers:brainstorming, verification-before-completion, systematic-debugging, finishing-a-development-branch**: o ciclo issue → branch → `npm run check` → PR → comentário cumpriu o papel, sem carregar as skills.
- **simplify, security-review, run, requesting-code-review, anthropic-skills:built-in-browser**: não foram necessárias.

### Entregáveis do briefing

- [x] Projeto rodando com 4 clientes fictícios, um por tema, cada um com assinatura única: `helena-prado` (Clássico Editorial), `livia-saraiva` (Contemporâneo Minimal), `bastos-arruda-lemos` (Institucional Premium), `marina-tavares` (Humano e Próximo). `npm run build:todos` gera os seis clientes (com `exemplo` e `tomas-reis`, só de teste).
- [x] `README.md` com cliente novo, troca de tema, build e deploy; tema novo em `docs/temas.md`.
- [x] `docs/skills-usadas.md`, `docs/checklist-oab.md`, `docs/decisoes.md`.
- [x] Guia de Marca e Uso em PDF e DOCX (`docs/entregaveis/guia-de-marca.*`), regerado com os screenshots atuais.
- [x] Proposta comercial modelo (`docs/entregaveis/proposta-comercial.docx`), com item de tema exclusivo.
- [x] Planilha de briefing (`docs/entregaveis/briefing-cliente.xlsx`).
- [x] Skill de projeto `nova-landing-advogado` (`.claude/skills/`).
- [x] Screenshots desktop e mobile de cada demo em `docs/screenshots/`.
- [x] Lighthouse ≥ 95 nas quatro categorias (`npm run lighthouse`: 99–100 em 13 páginas das 4 demos).
- [x] WCAG AA (`npm run a11y`: 45 testes) e lint OAB sem erros (`npm run check`).
- [ ] Formulário com envio real nas demos: depende da access key do Web3Forms (#87).
