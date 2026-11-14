# Hospedagem no Netlify (plano grátis)

O site saiu da Vercel e foi para o **Netlify Free**, que permite uso comercial sem custo. O código da loja, o banco (Neon) e as fotos (Cloudinary) continuam os mesmos. O que muda é só a "embalagem" da hospedagem:

| Parte | Na Vercel | No Netlify |
|---|---|---|
| Site (React) | serviço `frontend` | arquivos estáticos de `frontend/dist` |
| API (Express) | serviço `backend` | uma Netlify Function (`netlify/functions/api.mjs`) |
| Prévia da peça no WhatsApp | regra por *user-agent* no `vercel.json` | Edge Function `netlify/edge-functions/share-preview.js` |
| Regras e cabeçalhos | `vercel.json` | `netlify.toml` |

**Migração concluída em 14/11/2026:** o domínio aponta para o Netlify, o projeto da Vercel foi apagado e os registros `_vercel` saíram do registro.br. Os passos abaixo ficam como histórico.

## ⚠️ Limite do plano grátis: 300 créditos por mês

| Uso | Créditos |
|---|---|
| Cada publicação (deploy de produção) | 15 |
| 1 GB de tráfego | 20 |
| 10 mil acessos | 2 |
| Execução da API | 10 por GB-hora |

Uma loja pequena gasta em torno de **60 a 120 créditos por mês**. **Se os 300 acabarem, o Netlify pausa o site até o mês seguinte**: não há cobrança extra, mas a loja sai do ar. Para economizar:

- O `netlify.toml` já **só publica a `main`**, sem prévias de PR, e **só quando muda algo que vai para o site**. Commits só de documentação ou do CI não gastam créditos.
- **Junte as mudanças**: cada merge na `main` que muda o site gasta 15 créditos. Prefira juntar vários ajustes num PR só.
- As fotos ficam na Cloudinary e não contam no tráfego do Netlify.
- Acompanhe em **Netlify → Team → Usage & billing** uma vez por semana.
- Mantenha o Netlify da loja **numa equipe separada do portfólio**: a pausa vale para todos os sites da mesma equipe.

## Passo 1 — Criar o site no Netlify

1. Crie uma conta em **https://app.netlify.com** com **Continue with GitHub** e ative a verificação em duas etapas.
2. **Add new project → Import an existing project → GitHub** → autorize o acesso **só ao repositório `Brincos-de-Princesa`**.
3. Escolha o repositório. O Netlify lê o `netlify.toml` e preenche o comando de build (`npm run build`), a pasta publicada (`frontend/dist`) e as funções. **Não altere nada.**
4. **Antes de clicar em Deploy**, cadastre as variáveis do Passo 2: sem elas, o site sobe, mas a API recusa iniciar.

## Passo 2 — Variáveis de ambiente

Em **Project configuration → Environment variables → Add a variable**. Copie os valores que estão hoje na Vercel; os marcados com 🔒 são segredos (marque **Contains secret values**).

| Variável | Valor |
|---|---|
| `SITE_MODE` | `catalog` |
| `PUBLIC_FRONTEND_URL` | `https://www.brincosdeprincesa.com.br` |
| `PUBLIC_BACKEND_URL` | `https://www.brincosdeprincesa.com.br` |
| `FRONTEND_ORIGINS` | `https://www.brincosdeprincesa.com.br,https://NOME-DO-SITE.netlify.app` (troque pelo endereço que o Netlify der; tire o `.netlify.app` depois da troca do domínio) |
| `VITE_API_BASE_URL` | `/api/v1` |
| `DATABASE_URL` 🔒 | conexão **pooled** do usuário `brinco_app` no Neon (a mesma da Vercel) |
| `DB_SSL` | `true` |
| `DB_POOL_MAX` | `3` |
| `STORAGE_PROVIDER` | `cloudinary` |
| `CLOUDINARY_CLOUD_NAME` 🔒 | o mesmo da Vercel |
| `CLOUDINARY_API_KEY` 🔒 | o mesmo da Vercel |
| `CLOUDINARY_API_SECRET` 🔒 | o mesmo da Vercel |

**Anti-robô (Cloudflare Turnstile, opcional):** `TURNSTILE_SITE_KEY` (pública) e `TURNSTILE_SECRET_KEY` 🔒, criadas em *Cloudflare → Turnstile → Add widget* com os domínios `brincosdeprincesa.com.br` e `www.brincosdeprincesa.com.br`. O desafio só liga quando **as duas** existem; sem elas, os formulários funcionam como antes. Como toda variável do Netlify, ela só vale a partir do **próximo deploy** (a página lê a chave pública pela API, então não é preciso mudar nada no site).

`NODE_ENV` e `TRUST_PROXY` **não** precisam ser cadastradas: a função já usa `production` e `1`.

A Vercel não deixa ler os valores marcados como *Sensitive* (`DATABASE_URL` e Cloudinary). Se você não os tiver guardados:
- **Cloudinary**: em **Settings → API Keys**, o *Cloud name* e a *API Key* aparecem; o *Secret* aparece clicando no olho.
- **`DATABASE_URL`**: o Neon não mostra a senha do `brinco_app`, porque esse usuário foi criado por SQL. Nesse caso, é preciso definir uma senha nova para ele e trocar **na Vercel e no Netlify ao mesmo tempo**. Peça ajuda: há um jeito de fazer isso sem tirar o site do ar.

## Passo 3 — Primeira publicação e testes (o site real continua na Vercel)

1. Clique em **Deploy**. Em 1 a 2 minutos o site fica em `https://NOME-DO-SITE.netlify.app`.
2. Confira nesse endereço:
   - `/api/v1/ready` responde `"database":"ok"`;
   - a página inicial e uma peça abrem, com as fotos;
   - `/sitemap.xml` lista as peças;
   - o painel `/admin` aceita o login;
   - `Termos` abre com o texto do modo catálogo.

## Passo 4 — Apontar o domínio (registro.br)

1. No Netlify: **Domain management → Add a domain** → `www.brincosdeprincesa.com.br` e depois `brincosdeprincesa.com.br`. O Netlify mostra os registros DNS a criar.
2. No **registro.br** → domínio → **DNS → Editar zona**: troque os registros que hoje apontam para a Vercel pelos que o Netlify mostrou (normalmente um `CNAME` para o `www` e um registro `A` ou `ALIAS` para o domínio sem `www`). **Copie exatamente os valores do Netlify.**
3. Aguarde a propagação (de minutos a algumas horas). O Netlify emite o HTTPS sozinho; confira em **Domain management → HTTPS**.
4. Teste de novo os itens do Passo 3 em `https://www.brincosdeprincesa.com.br`.
5. Tire o endereço `.netlify.app` de `FRONTEND_ORIGINS` e faça **Deploys → Trigger deploy**.

## Passo 5 — Desligar a Vercel (depois de alguns dias estável)

✅ Feito em 14/11/2026: projeto `brincos-de-princesa` apagado na Vercel (os outros projetos da conta não foram tocados) e registros TXT `_vercel` removidos.

## Ao ligar as vendas

Siga o [passo a passo de vendas](PASSO-A-PASSO-LIGAR-VENDAS.md), cadastrando as variáveis **no Netlify**. Depois de mudar variáveis, faça **Deploys → Trigger deploy → Deploy site** para que passem a valer. As tarefas automáticas do cron-job.org usam as mesmas URLs.
