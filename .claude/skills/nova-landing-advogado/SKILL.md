---
name: nova-landing-advogado
description: Use when a new lawyer or law firm client arrives with a briefing (free text, WhatsApp transcript, e-mail or the filled briefing-cliente.xlsx) and their landing page must be created in this repo — new clientes/<slug>/cliente.json, theme choice, OAB-compliant copy, build and screenshots.
---

# Nova landing de advogado

Briefing de cliente novo vira `clientes/<slug>/cliente.json` validado, site em `dist/<slug>/` e screenshots em `docs/screenshots/`. O schema (`src/lib/schema.ts`) e o lint OAB já barram o que é mecânico; esta skill cobre o que exige julgamento: tema, reescrita do pedido do cliente dentro do Provimento 205/2021 e o que fica pendente.

## Fluxo

1. **Ler o briefing inteiro** e separar: dados (nome, OAB/UF, contatos, endereço, formação), áreas, público, pedidos de copy.
2. **Faltou dado obrigatório?** Sem nome, número da OAB com UF, e-mail, WhatsApp ou endereço completo, o schema reprova. Pergunte ao usuário só esses; o resto vira pendência no relatório.
3. **Slug:** nome curto do profissional ou da sociedade em kebab-case (`ricardo-abreu`, `bastos-arruda-lemos`). Confira que `clientes/<slug>/` não existe.
4. **Gerar o `cliente.json`:**
   - Planilha preenchida: `npm run novo-cliente -- --de-planilha <arquivo.xlsx>`. Leia os avisos `!` e corrija o que o script apontar.
   - Texto livre: escreva o JSON à mão, no formato de `clientes/tomas-reis/cliente.json`. Área sem modelo: escreva no mesmo padrão (resumo de uma linha, descrição com os serviços concretos). Não rode o `novo-cliente` interativo por pipe.
   - `src/conteudo/areas/<area>.json` (trabalhista, família, empresarial, criminal, previdenciário) é **referência de conformidade, não texto final**. Use-o para saber o que pode ser dito dentro da OAB e reescreva com o vocabulário e o público do briefing: etapas de `como-funciona`, itens de `diferenciais`, perguntas do FAQ e descrições das áreas. Etapas genéricas como "Primeiro contato › Leitura dos documentos › Orientação por escrito › Acompanhamento" valem para qualquer advogado e não entram como estão: diga o que acontece **nesta** área (ex.: previdenciário: "conferência do CNIS", "pedido no INSS", "recurso ou ação").
   - `trajetoria` começa pela inscrição na OAB: a seção "Sobre" conta os anos de trajetória a partir do menor ano dela. Graduação fica em `formacao`.
5. **Hero e manifesto.** O título do hero tem que responder, sem depender do subtítulo: o que o advogado faz e para quem (área + público, e a cidade quando couber). Ex.: "Advocacia criminal para empresas e seus administradores, em Curitiba", e não "Ler a lei com atenção antes de cada decisão". Frase de efeito vai para `manifesto`, que precisa ter texto **diferente** do título; texto igual faz a seção não renderizar e deixa um buraco na página. Sem frase própria, tire `manifesto` de `secoes`.
6. **Seções.** Ligue só o que o briefing sustenta; nada entra só porque existe:
   - `artigos`: só com **3 ou mais** artigos. Com 1 ou 2 a seção parece blog abandonado; deixe fora de `secoes` e anote "escrever artigos" nas pendências.
   - `diferenciais` ("Forma de trabalho"): só com itens que sejam deste escritório (ex.: "um sócio responsável por cliente", "atendimento aos sábados"). Sigilo profissional, atendimento remoto e linguagem simples todo advogado oferece; se for só isso, deixe a seção fora.
   - `faq`: perguntas que o público desta área faz de verdade, no jeito dele de falar.
7. **Sem texto repetido entre clientes.** Antes do build, compare as frases de `como-funciona`, `diferenciais`, `faq`, `hero` e `manifesto` com as dos outros `clientes/*/cliente.json` (menos `exemplo` e `tomas-reis`). Frase igual a outro cliente é reescrita. Rótulos de interface (menu, formulário, rodapé) ficam de fora dessa conferência.
8. **Tema** pela tabela abaixo. Na dúvida, o mais sóbrio.
9. **Copy dentro da OAB** (tabela de pedidos abaixo e `docs/checklist-oab.md`). Cada pedido vedado é recusado e anotado para o relatório; nunca entra amenizado.
10. **Verificar**, nesta ordem:
   1. `node scripts/lint-oab.mjs <slug>`: zero erros. Aviso é termo ambíguo: mantenha só se o sentido for técnico (ex.: "parcelamento" de débito fiscal) e cite no relatório. Se der para dizer o mesmo sem o termo, reescreva ("pago a maior" vira "pago indevidamente"). Não mexa no lint.
   2. `npm run build -- <slug>`: valida o schema e gera `dist/<slug>/`.
   3. `npm run check`: termina sem erro (avisos de TypeScript em `scripts/` já existiam e não bloqueiam).
   4. `npm run screenshots -- <slug>`: gera `docs/screenshots/<slug>-desktop.png`, `-mobile.png` e `-tela.png`. Abra o desktop e o mobile e confira a lista de **Conferência visual** abaixo.
11. **Relatório** para o usuário (formato abaixo). Commit só se o usuário pedir.

## Conferência visual

Olhe os screenshots como o advogado vai olhar, não como quem fez. Cada item reprovado é corrigido no `cliente.json` ou, se depender de código, vira pendência no relatório.

- **Hero em 5 segundos:** só com a primeira tela, dá para dizer quem é, o que faz e para quem?
- **CTA na primeira tela do celular** (390px): o botão de WhatsApp ou de mensagem aparece sem rolar. Retrato grande antes do título empurra o CTA para fora.
- **Nada cobrindo o CTA nem o conteúdo:** banner de cookies, botão flutuante do WhatsApp sobre texto, número de OAB ou formulário.
- **Monograma:** lê-se como as iniciais do cliente, não como outra marca (ex.: "HP"). Em sociedade, confira se nenhum sócio do nome ficou de fora (ex.: "BL" para Bastos **Arruda** Lemos). Se ficou, é pendência de código.
- **Fotos:** retratos com o mesmo tratamento (luz, fundo, corte); colorido em vez de P&B para pessoa física; foto de ambiente que pareça um lugar de atendimento (mesa, sala de reunião), não coworking, cabine de vidro ou decoração. Na dúvida, sem foto de ambiente.
- **Números:** nada de número grande que não informe (ex.: "4 áreas"), e o mesmo número não aparece duas vezes na página.
- **Seção vazia ou rala:** buraco entre seções, artigo único, coluna só com título.
- **Dados de contato:** nada de `.example`, `90000-0000` ou WhatsApp que não abre conversa num cliente real.

## Tema

| Briefing indica | Tema |
|---|---|
| Advocacia tradicional, empresarial, criminal, tom clássico | `classico-editorial` |
| Consultivo, trabalhista, startups, público jovem, "moderno e limpo" | `contemporaneo-minimal` |
| Escritório com sócios e equipe, clientes empresariais, "institucional" | `institucional-premium` |
| Família, previdenciário, pessoa física, "acolhedor" | `humano-proximo` |

Empate entre duas linhas: siga o tom pedido (clássico ou moderno) e, se ainda empatar, o mais sóbrio. Advogado sozinho não vai para `institucional-premium` só por atender empresas: o tema pede quadro societário e faixa de números de estrutura. Sem equipe, prefira `classico-editorial` ou `contemporaneo-minimal`.

## Pedidos comuns do cliente

| Pedido | O que fazer |
|---|---|
| "Consulta gratuita", preço, parcelamento de honorários | Recusar. Contato vira "Conversar pelo WhatsApp". |
| "Mais de N clientes", "R$ X recuperados", "% de êxito" | Recusar. Números só de estrutura (anos de inscrição, áreas, integrantes). |
| Nome ou logo de clientes, casos ganhos | Recusar. Descrever o público em geral ("pequenas empresas"). |
| "O melhor", "referência", "líder" | Recusar. Fatos: formação, áreas, forma de atendimento. |
| "Especialista em X" | Só com título de especialização em X na formação. Sem título, "atuação em". |
| Depoimentos | Seção desligada. Só ligar com autorização registrada de cada autor. |
| Cargo público anterior como chamariz | Só como fato na `trajetoria`, sem destaque. |

## Campos sem resposta no briefing

| Campo | Valor provisório |
|---|---|
| `site` sem domínio | `https://adv-<slug>.pages.dev` (nunca `.example`; vira canonical, sitemap e OG) |
| `cloudflare` | `adv-<slug>`. Atenção: com esse campo, merge na `main` publica o site. Cliente fictício ou de teste fica sem ele. |
| `web3forms` | Omitir. Contato mostra WhatsApp, e-mail e telefone. |
| `fotos` | `{}`. Pendência: arquivos em `clientes/<slug>/fotos/` e `alt` de cada um. Peça ao cliente, por escrito: retrato colorido de cada advogado, com fundo neutro, de frente ou em leve ângulo, todos na mesma sessão ou com a mesma luz; foto horizontal real do ambiente de atendimento, só se ele tiver uma boa. Banco de imagens só para ambiente, nunca para pessoas da equipe. |
| `cores` | `{}`. A paleta sai do nome dentro da faixa do tema. |

FAQ e áreas escritos por você que citam lei, prazo ou artigo são rascunho: liste-os no relatório para o advogado conferir.

## Relatório

Entregue nesta ordem:
1. Slug, tema e o motivo em uma linha.
2. Comandos rodados e resultado de cada um.
3. Pedidos recusados, cada um com a regra (`docs/checklist-oab.md`) e o que entrou no lugar.
4. Pendências com o cliente: fotos, domínio, access key do Web3Forms, avisos do lint mantidos, textos jurídicos a conferir, artigos a escrever (se `artigos` ficou fora).
5. Itens da **Conferência visual** que reprovaram e dependem de código, cada um com o screenshot onde aparece.
6. Caminhos: `clientes/<slug>/cliente.json`, `dist/<slug>/`, `docs/screenshots/<slug>-*.png`.

## Erros comuns

- Rodar axe à mão no site novo e confiar no resultado: o hero anima, e a primeira leitura pega contraste intermediário. Os temas já passam no `npm run a11y` pelas demos; só audite de novo se `cores` foi fixado, e com `reducedMotion: 'reduce'`.
- `site` com domínio inventado: o build passa, mas canonical e OG apontam para lugar nenhum.
- Amenizar um pedido vedado ("primeira conversa sem compromisso") em vez de recusar: continua sendo gratuidade como chamariz.
- Copiar etapas, diferenciais e FAQ da biblioteca de áreas sem reescrever: o site sai com o mesmo texto de outros clientes e entrega que é template.
- Título do hero que é slogan ("Ler a lei com atenção…") em vez de dizer área e público.
