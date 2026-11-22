# Skills — inventário e uso

Levantamento feito em 2026-11-18. Fontes: usuário (`~/.claude/skills`), plugins (`superpowers`, `frontend-design`, `claude-seo`, `marketing-skills`, `anthropic-skills`) e nativas do Claude Code. Skill própria do projeto: `nova-landing-advogado` (`.claude/skills/`), que leva um briefing em texto ou planilha até o site buildado, com lint OAB e screenshots.

Legenda: ✅ usar · ➖ opcional/pontual · ❌ não se aplica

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
