# Deploy no Cloudflare Pages

Cada cliente é um projeto próprio no Cloudflare Pages. O workflow `.github/workflows/deploy.yml` builda o site com `npm run build -- <slug>` e envia `dist/<slug>/` com o Wrangler (deploy direto, sem integração Git do Cloudflare).

## Como um cliente entra no deploy

O `cliente.json` precisa do campo `cloudflare` com o nome do projeto:

```json
{
  "cloudflare": "adv-helena-prado",
  "tema": "classico-editorial",
  ...
}
```

- Nome: até 58 caracteres, letras minúsculas, números e hífens, sem hífen nas pontas. Convenção: `adv-<slug>`.
- Sem o campo, o cliente nunca é publicado (é o caso de `exemplo` e `tomas-reis`, que só servem a testes).
- O projeto é criado no primeiro deploy, se ainda não existir, com `main` como branch de produção.

## Quando o deploy roda

| Gatilho | Quem é publicado |
|---|---|
| Push na `main` que muda `clientes/<slug>/` | Só esse cliente |
| Push na `main` que muda código compartilhado (`src/`, `public/`, `astro.config.mjs`, `package.json`, `package-lock.json`, `tsconfig.json`, `scripts/build-cliente.mjs`) | Todos os clientes com `cloudflare` |
| Push que só muda docs, testes ou outros scripts | Ninguém |
| Manual: **Actions → Deploy → Run workflow**, campo `cliente` | O slug informado, ou todos com `todos` |

No push, a comparação é com o último deploy de push que terminou com sucesso, não com o push anterior: pushes seguidos podem ter runs cancelados pela fila, e assim nenhuma mudança se perde. Sem deploy anterior com sucesso, publica todos. Um deploy manual não avança essa base.

Pelo terminal, o manual é `gh workflow run deploy.yml -f cliente=<slug>`.

Cada cliente roda num job separado (`publicar <slug>`): a falha de um não impede os outros. Antes do build, o job roda o lint OAB do cliente; o build também valida o `cliente.json`. Para conferir localmente quem seria publicado: `node scripts/deploy-alvos.mjs --desde <sha>`.

## Secrets do repositório

Em **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Onde conseguir |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Painel do Cloudflare → **Workers & Pages** → coluna da direita, "Account ID". |
| `CLOUDFLARE_API_TOKEN` | **My Profile → API Tokens → Create Token → Create Custom Token**, com a permissão **Account → Cloudflare Pages → Edit**, restrita à conta acima. Só essa permissão. |

Pelo terminal: `gh secret set CLOUDFLARE_ACCOUNT_ID` e `gh secret set CLOUDFLARE_API_TOKEN` (o valor é pedido sem eco).

Sem os dois secrets, o job `publicar` falha logo no primeiro passo com a mensagem do que falta.

## Endereço publicado

O primeiro deploy deixa o site em `https://<projeto>.pages.dev`. Se o subdomínio já estiver em uso por outra conta, o Cloudflare acrescenta um sufixo (ex.: `adv-helena-prado-4kx.pages.dev`); o endereço real aparece no log do passo **Publicar** e no painel.

O campo `site` do `cliente.json` define as URLs canônicas, o sitemap e o Open Graph. Ele precisa ser o endereço definitivo: o domínio próprio, ou o `pages.dev` enquanto não houver domínio.

## Domínio próprio

1. No painel: **Workers & Pages → projeto → Custom domains → Set up a custom domain**, e informe o domínio (ex.: `helenaprado.adv.br`).
2. DNS:
   - **Domínio com DNS no Cloudflare:** o registro é criado sozinho.
   - **DNS em outro provedor (Registro.br, por exemplo):** crie o `CNAME` que o painel mostrar, apontando para `<projeto>.pages.dev`. Para o domínio raiz (sem `www`), o provedor precisa aceitar CNAME/ALIAS no apex; se não aceitar, transfira o DNS para o Cloudflare (o Registro.br permite trocar os servidores DNS).
3. O HTTPS é emitido sozinho, em minutos, depois que o DNS propaga.
4. Troque `site` no `cliente.json` para `https://<domínio>` e faça push: o deploy republica com as URLs canônicas certas.
5. Opcional: adicione também o `www` e redirecione um para o outro com uma **Redirect Rule** do Cloudflare (exige o DNS no Cloudflare).

## Retirar um cliente do ar

Apague o campo `cloudflare` para parar os deploys. O site continua no ar até o projeto ser excluído no painel (**Settings → Delete project**).
