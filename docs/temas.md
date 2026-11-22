# Como criar um tema novo

Um tema é uma pasta em `src/temas/<id>/` mais o `id` registrado no schema. O build importa só o tema e as seções que o cliente escolheu (`src/temas/index.ts`), então um tema novo não pesa nos sites dos outros clientes. O contrato está em `src/temas/tipos.ts`; este documento é o passo a passo.

Antes de começar, defina por escrito para quem o tema é, a tipografia e o gesto memorável (um só). Os quatro temas atuais diferem em estrutura e tipografia, não só em cor; um tema que só troca a paleta de outro não justifica uma pasta nova.

## 1. Arquivos do tema

```
src/temas/<id>/
  index.ts         DefinicaoTema (obrigatório)
  tokens.css       escala, fontes, espaçamento e tokens de seção (obrigatório)
  secoes/hero.astro  hero do tema (obrigatório: não há hero comum)
  secoes/<secao>.astro  variantes opcionais de outras seções
```

### `index.ts`

Importa o `tokens.css` e exporta por padrão um `DefinicaoTema`:

| Campo | O que é |
|---|---|
| `id` | O mesmo nome da pasta e da entrada em `TEMAS`. |
| `fontes` | Lista de `Fonte` (`src/lib/fontes.ts`): família, URL do woff2 do subset latin importado com `?url` do Fontsource, faixa de peso e `preload`. Só o subset latin; preload só nas fontes da primeira tela. |
| `paleta` | `TokensPaleta` (`src/assinatura/paleta.ts`): `fundo` e `texto` fixos; `destaque` e `primaria` em luminosidade e croma OKLCH, com o matiz vindo do nome do cliente. Restrinja com `destaque.matiz` (faixa em graus) ou `destaque.tintas` (lista de matizes). A correção de contraste AA roda sobre o resultado. |
| `monograma` | Um de `ESTILOS_MONOGRAMA` (`src/assinatura/monograma.ts`). |
| `padrao` | Uma de `FAMILIAS_PADRAO` (`src/assinatura/padrao.ts`). Hoje cada tema usa uma família diferente; para um quinto, reaproveite a mais próxima ou crie uma família nova em `padrao.ts`. |
| `retratoNoHero` | Opcional. `true` quando o hero já mostra `fotos.retrato`; a seção Sobre passa a usar a foto do escritório. |

Instale a fonte com `npm install @fontsource-variable/<familia>` (ou `@fontsource/<familia>` se não houver variável). O teste `src/lib/seo.test.ts` confere que o woff2 de cada tema existe, porque a imagem OG desenha o texto a partir dele.

### `tokens.css`

Tudo dentro de `@layer tema { ... }`. **Sem cores fixas**: cor vem da paleta (`--cor-*`), que passa pela correção de contraste. Derivações com `color-mix()` sobre `--cor-*` são aceitas.

**Obrigatórios** (as seções comuns usam sem valor de reserva):

- Escala: `--texto-pequeno`, `--texto-medio`, `--texto-titulo-3`, `--texto-titulo-2`, `--texto-display`
- Grade: `--grade-colunas`, `--grade-vao`
- Fontes: `--fonte-titulo`, `--fonte-texto` (com pilha de reserva do sistema)

**Recomendados** (têm valor neutro em `src/styles/base.css`, mas o tema quase sempre muda): `--texto-base`, `--entrelinha`, `--largura-texto`, `--largura-max`, `--margem`.

**Classes que o tema define** (as seções usam, `base.css` não estiliza): `.grade`, `.botao`, `.botao-primario`, `.botao-secundario`. Estilo de `h1`–`h3` (peso, entrelinha, espaçamento) também fica aqui.

**Tokens de seção** (opcionais, todos com valor de reserva no componente). Defina os que o tema precisa para que a seção comum tenha a cara dele:

| Prefixo | Seção | Tokens |
|---|---|---|
| `--cabecalho-*` | Cabeçalho | `fio`, `fundo`, `texto`, `suave`, `monograma`, `nome-fonte`, `nome-peso`, `nome-tamanho`, `nome-estilo`, `link-fundo`, `link-raio`, `link-sublinhado` |
| `--sobre-*` | Sobre | `traco`, `marcador-cor`, `marcador-raio`, `marcador-tamanho`, `ano-fonte`, `ano-peso`, `ano-estilo`, `numero-cor`, `numero-peso`, `foto-proporcao`, `foto-raio`, `foto-filtro`, `foto-foco` |
| `--areas-*` | Áreas | `topo`, `borda`, `fundo`, `raio`, `respiro`, `vao`, `largura-min`; desenho do ícone: `icone-cor`, `icone-ativo`, `icone-tamanho`, `icone-traco`, `icone-ponta`, `icone-juncao`, `icone-preenchimento` (duotom, só nos paths de `FORMAS`), `icone-fundo`, `icone-respiro`, `icone-raio` (placa) |
| `--etapas-*` | Como funciona | `contagem`, `traco`, `numero-cor`, `numero-peso`, `numero-tamanho`, `numero-estilo`, `numero-fundo`, `numero-raio`, `numero-caixa` |
| `--diferenciais-*` | Diferenciais | `traco`, `fundo`, `marcador-cor`, `marcador-largura`, `marcador-altura`, `marcador-raio` |
| `--equipe-*` | Equipe | `largura-min`, `foto-proporcao`, `foto-raio`, `foto-filtro` |
| `--faq-*` | FAQ | `traco`, `fundo`, `raio`, `respiro`, `vao`, `marca-cor` |
| `--depoimentos-*` | Depoimentos | `traco`, `fundo`, `raio`, `respiro`, `vao`, `largura-min`, `fonte`, `estilo`, `peso`, `tamanho`, `aspas`, `aspas-cor`, `aspas-tamanho` |
| `--localizacao-*` | Localização | `fundo`, `rua`, `praca`, `pino`, `traco`, `raio` |
| `--contato-*` | Contato | `campo-fundo`, `campo-raio`, `campo-respiro`, `campo-borda-cor`, `campo-borda-largura` |
| `--rodape-*` | Rodapé | `fundo`, `texto`, `suave`, `fio` |

Para conferir a lista contra o código: `grep -rhoE 'var\(--(cabecalho|areas|sobre|etapas|diferenciais|equipe|faq|depoimentos|localizacao|contato|rodape)-[a-z0-9-]+' src/secoes | sort -u`.

### `secoes/`

- `hero.astro` é obrigatório e é onde mora o momento memorável do tema. Use os helpers de `src/movimento/` (`data-entrada`, `data-reveal`); o estado oculto só existe com script e movimento permitido.
- Outra variante só quando a composição muda (estrutura, não cor): ver Sobre e Áreas no Clássico Editorial e no Contemporâneo Minimal, Equipe no Institucional Premium e Como funciona no Humano e Próximo. Para mudar só a aparência, prefira tokens. Cada tema tem pelo menos uma seção com composição própria além do hero.
- Toda seção recebe `PropsSecao` (`cliente`, `tema`, `id`) e usa `id` como âncora no elemento raiz.

## 2. Registro no código

1. Acrescente o `id` em `TEMAS` (`src/lib/schema.ts`). Isso já leva o tema ao schema, ao `novo-cliente` e à lista suspensa da planilha.
2. Rode `npm run planilha` para regerar `docs/entregaveis/briefing-cliente.xlsx`; ajuste o texto "quatro temas" na orientação do campo `tema` em `src/lib/planilha.ts`.

### Tema exclusivo de um cliente

Tema sob encomenda segue os mesmos passos, com uma diferença no registro: o `id` **não** entra em `TEMAS`, e sim em `TEMAS_EXCLUSIVOS` (`src/lib/schema.ts`), com o slug do cliente dono (`'<id>': '<slug>'`). Assim ele fica fora da planilha e do `novo-cliente`, e o build de qualquer outro cliente que use o tema falha com o nome do dono. Não precisa de demo nem de entrada no Guia de Marca; os screenshots do próprio cliente fazem esse papel.

## 3. Fora do código

- **Demo:** crie `clientes/<slug-demo>/cliente.json` com o tema novo (copy dentro do `docs/checklist-oab.md`) e acrescente o slug em `DEMOS` (`scripts/demos.mjs`). Lighthouse, a11y e o Guia de Marca leem essa lista.
- **Guia de Marca:** entrada em `TEMAS` de `scripts/guia-de-marca.mjs` (nome, para quem, tipografia, caráter); depois `npm run screenshots -- <slug-demo>` e `npm run guia-de-marca`.
- **README:** linha na tabela de temas, com screenshot.
- **Skill `nova-landing-advogado`:** acrescente o tema na tabela de escolha em `.claude/skills/nova-landing-advogado/SKILL.md`.
- **Decisões:** uma linha em `docs/decisoes.md` com tipografia, faixa de paleta e o gesto do hero, e o porquê.

## 4. Checklist de saída

- [ ] WCAG AA: texto sobre fundo ≥ 4,5:1, alvo de toque ≥ 24px, foco visível (`--foco-*`). A paleta já é corrigida, mas `color-mix()` e opacidades do tema não são: confira.
- [ ] `prefers-reduced-motion`: com movimento reduzido nada fica escondido nem se move além de troca de opacidade.
- [ ] Zero JS por padrão: script só em ilha que precisa dele.
- [ ] Nenhuma fonte ou recurso de terceiros fora do Fontsource local.
- [ ] `npm run check`
- [ ] `npm run a11y`
- [ ] `npm run lighthouse` (≥ 95 nas quatro categorias)
- [ ] Screenshots desktop e mobile da demo, lado a lado com os outros temas: não pode parecer o mesmo site com outra pele.
