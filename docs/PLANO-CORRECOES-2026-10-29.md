# Plano de correções — auditoria de 29/10/2026

Base: [AUDIT-2026-10-29.md](AUDIT-2026-10-29.md). Última atualização: 30/10/2026.

Estados: **pendente** · **em andamento** · **corrigido** (código alterado, sem evidência suficiente) · **validado** (corrigido e coberto por teste que passou) · **bloqueado** (depende de credencial, ambiente ou decisão).

## 1. Resumo da verificação final

Comando: `npm run check` (lint → testes → build → validação do `vercel.json`), com integração apontada para um cluster PostgreSQL 18 descartável (porta 55439, papéis `brinco_owner`/`brinco_app` idênticos aos do CI).

| Verificação | Resultado |
|---|---|
| Lint (frontend + backend) | sem erros |
| `npm audit` | 0 vulnerabilidades |
| Frontend (Vitest) | 13 arquivos, **54/54** |
| Backend unitário | 38 arquivos, **228/228** |
| Integração PostgreSQL | 13 arquivos, **68/68** (eram 10 arquivos/50 testes antes) |
| Build Vite | OK |
| Schema Vercel | OK |
| Mercado Pago sandbox | **bloqueado** — sem credenciais `TEST-` |

Para reproduzir a integração localmente sem alterar suas credenciais, use um banco com papéis próprios e passe `TEST_DATABASE_URL`/`TEST_DATABASE_ADMIN_URL` com senhas diferentes (o executor recusa senhas iguais, corretamente).

## 2. Itens

### Críticos

| ID | Problema | Estado | Arquivos | Testes |
|---|---|---|---|---|
| C1.1 | Pagamento tardio silencioso (reserva vencida / pedido encerrado / cobrança duplicada) | **validado** | `paymentRepository.js`, `paymentService.js`, migration `016` | `payment-incidents-postgres` (5 cenários), `orders-postgres`, `payment-service.test` |
| C1.2 | Preferência sem expiração; boleto/lotérica disponíveis | **corrigido** (lógica validada; aceitação pela API do MP **bloqueada** até sandbox) | `paymentProvider.js`, `paymentRepository.js` | `mercado-pago-provider.test` (3), `payment-incidents-postgres` (prazo = reserva; recusa quando restam < 3 min) |
| C1.3 | Pedido impagável após falha de comunicação com o MP (N1) | **validado** | `paymentRepository.prepare`, `CheckoutPage.jsx` | `payment-incidents-postgres` ("recovers an attempt…") |
| C1.4 | Valor pago divergente sem alerta | **validado** | `paymentRepository.js` | `payment-incidents-postgres` |
| C1.5 | Estorno de cobrança duplicada alterava o pedido pago (risco que surgiria com C1.1) | **validado** | `approveWithoutFulfillment` mantém `aprovado_em` nulo | `payment-incidents-postgres` ("duplicate charge…") |
| C1.6 | Alerta operacional de ocorrência | **corrigido** (log estruturado `PAYMENT_INCIDENT_OPENED` após commit + contador no painel); alerta ativo depende de **D2** | `paymentService.js`, `adminRepository.dashboard` | `payment-service.test` |
| C2 | Credenciais e banco | **bloqueado** (requer sua autorização — ver §4) | — | — |
| C3 | CSRF invalidado por segunda aba | **validado** | `security/csrf.js`, `adminAuthService.js`, `customerAuthService.js`, controllers | `csrf-multitab-postgres` (4: 3 abas concorrentes, token forjado/ausente/de outra sessão, origem estranha, logout, sessão legada), `admin-auth.test` (2) |
| C4 | LGPD sem tratamento | **validado** (prazos legais **dependem de validação jurídica** — D3) | migration `017`, `adminRepository.js`, rotas admin/cliente, `AdminOperations.jsx`, `CustomerAccountPage.jsx` | `admin-operations-postgres` (2), `customer-privacy-postgres` |

**Como C1 funciona agora.** O provedor confirma o pagamento → se o pedido ainda está pendente e a reserva ativa, o fluxo normal segue. Caso contrário, o pagamento é gravado como `APPROVED` (o dinheiro entrou), o pedido **não** é alterado nem recebe estoque, e uma linha em `app.pagamento_ocorrencias` fica aberta até um administrador registrar a resolução (ex.: "estornado no MP" ou "enviado manualmente após ajuste de estoque"). Estornos de pedidos pagos e contestações também abrem ocorrência. Tudo é idempotente por pagamento e tipo.

**Como C3 funciona agora.** O token CSRF é `HMAC-SHA256(token_da_sessão, "bdp-csrf:<admin|customer>:v1")`. Todas as abas da mesma sessão recebem o mesmo valor; quem não lê o cookie `httpOnly` não consegue calculá-lo. Continua obrigatório junto com a verificação de `Origin`. Sessões antigas migram uma única vez no primeiro `/me`.

### Estabilidade e experiência

| ID | Problema | Estado | Evidência |
|---|---|---|---|
| E1 | Cliente perde acesso ao pedido | **validado** | `GET /customers/orders/:code` (só o dono); `OrderPage` usa a conta quando não há token; pedidos da conta viram links. Teste: `admin-operations-postgres` ("only the owner…"). A tela em si não foi testada em navegador. |
| E2 | `rate_limits` cresce sem limite | **validado** | Varredura amostral (1%, lote 500, nunca falha a requisição). Teste: `operational-hardening.test`. |
| E3 | Sessões/tokens/idempotência nunca limpos | **validado** | Migration `018` (GRANT DELETE + índices) e `purgeExpiredCredentials` no job `expire-orders`. Teste com permissões reais: `admin-operations-postgres`. **Observação:** em modo catálogo o job não roda; executar `npm run jobs:expire-orders` periodicamente ou agendar (D5). |
| E4 | Duplicidade → 500 (e SQLSTATE exposto) | **validado** | `errorHandler` mapeia `23505`/`23503` para 409 e nunca devolve SQLSTATE. Testes: `operational-hardening`, `admin-operations-postgres`. |
| E5 | Produto e variante criados pela metade | **validado** | `initialVariant` na mesma transação; painel usa uma chamada. |
| E6 | 404 respondidos como 200 | **validado** | Detalhe de pedido, atualização de produto, criação de variante para produto inexistente. |
| E7 | `access_token_hash` exposto | **validado** | Removido do detalhe admin. |
| E8 | Bloqueio de conta por terceiros | **pendente** (decisão D4) | — |
| E9 | `Origin` inválido / cookie malformado → 500 | **validado** | Retornam 403/401. Teste: `operational-hardening`. |
| E10 | Painel admin incompleto | **corrigido** | Novas seções: ocorrências de pagamento, privacidade (LGPD), detalhe do pedido com mudança de status, ajuste de estoque. Lint e build OK; **não testado em navegador**. |
| E11 | Testes instáveis | **validado** | Timeout explícito (30 s) só nos testes que iniciam processo ou reimportam o app; suíte completa sem falhas. |
| E12 | Dependências / overrides | **pendente** (decisão D6) | Ver §3. |
| E13 | Arquivos temporários no repositório | **pendente** (requer sua confirmação para excluir) | Ver §5. |
| E14 | OneDrive | **pendente** (recomendação) | Ver §5. |
| N2 | Token do pedido em texto puro | **validado** | Resposta idempotente gravada sem token; replay emite token novo; migration `018` limpa registros antigos. Teste: `orders-postgres`. |
| N3 | Dimensões de variante descartadas | **validado** | `createVariant` grava peso e medidas. Teste: `admin-operations-postgres`. |
| N4 | Conta só oferecia exclusão | **corrigido** | Acesso, correção e exclusão, com andamento e resposta. |
| N5 | `?next=` sem validação | **validado** (mitigação preventiva) | `safeNext`. Teste: `CustomerAuthPage.test`. |
| N6 | Privacidade compartilha limitador com login | **pendente** (baixo) | — |
| N7 | Janela de 600 s do webhook vs. reenvios | **bloqueado** (sandbox) | — |

## 3. Decisões que dependem do proprietário

| ID | Decisão | Recomendação |
|---|---|---|
| D1 | **Pagamento tardio com estoque ainda disponível:** recuperar automaticamente (consumir estoque e marcar como pago) ou sempre exigir decisão humana? | Começar com decisão humana (implementado). Automatizar só depois de observar a frequência real; a automação mexe em estoque e prazo de produção sem ninguém olhar. |
| D2 | **Canal de alerta** para ocorrências e LGPD atrasada (e-mail para a loja, log drain da Vercel, WhatsApp…) | E-mail para um endereço da loja via outbox existente (exige um template novo no receptor de e-mail e uma variável `STORE_ALERT_EMAIL`). Sem alerta ativo, alguém precisa abrir o painel diariamente. |
| D3 | **Prazos LGPD por tipo.** Implementado: meta de 15 dias para todos (art. 19, II trata de acesso). Agentes de pequeno porte têm regras próprias da ANPD (Resolução CD/ANPD nº 2/2022). Exclusão precisa preservar dados com obrigação legal de guarda (fiscal). | Validar com assessoria jurídica antes das vendas. A execução da anonimização/exclusão ainda é manual; não há botão de "anonimizar cliente". |
| D4 | **Bloqueio de conta:** manter bloqueio por conta (protege contra força bruta distribuída, mas permite que terceiros bloqueiem a dona da loja) ou trocar por bloqueio por conta + IP com limite global maior? | Para o admin: bloqueio por conta + IP, com limite global alto e alerta; para clientes: manter como está. Mudança de regra de segurança: pede sua aprovação. |
| D5 | **Agendamento** do job de manutenção em modo catálogo (hoje sem cron). | Agendar diariamente o `expire-orders` também em catálogo, ou rodar o comando manual semanalmente até migrar para `commerce`. |
| D6 | **Dependências:** o rebaixamento local `@vercel/functions` 3.9.11 → 3.6.1 é redundante, porque o override `zod: ^4.6.7` já corrige o alerta (GHSA-mrhx-c7xc-m3w5, via `@vercel/cli-config` → `zod 4.1.11`). | Manter o override, voltar para `@vercel/functions` 3.10.x, rodar `npm audit` e `npm run check`, e só então commitar. |
| D7 | **Boleto/lotérica excluídos** do checkout (pagam em dias, depois da reserva). | Manter excluídos. Se quiser oferecer boleto, a reserva precisa durar dias, o que prende estoque de peças artesanais únicas. |

## 4. Credenciais (C2) — procedimento proposto, **não executado**

Situação: `backend/.env` local contém credenciais de **produção** do Mercado Pago (access token, client secret) e senha do banco, em pasta sincronizada pelo OneDrive. O arquivo não está no Git nem no histórico. O superusuário `postgres` local usa a mesma senha da aplicação.

Procedimento (após sua autorização):
1. Gerar credenciais de **teste** (`TEST-…`) no painel do Mercado Pago e usá-las no `.env` local; remover dele as credenciais de produção.
2. Se houver qualquer dúvida sobre a exposição pelo OneDrive (compartilhamentos, outros dispositivos), **revogar e gerar novo** access token/client secret de produção e cadastrar só nas variáveis da Vercel (Production).
3. Gerar `MERCADO_PAGO_WEBHOOK_SECRET` novo na mesma ocasião.
4. Trocar a senha local do `postgres` para uma diferente da do `brinco_app`; atualizar `TEST_DATABASE_ADMIN_URL`.
5. Confirmar que credenciais do Neon de produção não estão em nenhum arquivo local (`git grep`/`rg` por `neon.tech`).
6. Mover o projeto para fora do OneDrive ou excluir `backend/.env` da sincronização.

## 5. Arquivos locais e ambiente (E13/E14) — aguardando confirmação

Não versionados, sem uso pelo código: ~30 `*.log` na raiz (ignorados pelo Git), `trativo com Neon` (saída de um comando `git` redirecionada por engano), `-report` e `auditoria-seguranca.json` (saídas de `npm audit` em UTF-16), `backend-alteracoes.patch`, `backend/resultado-testes.txt`, `audit-*.json`. Recomendação: arquivar fora do projeto ou excluir. A exclusão não foi feita porque é irreversível.

OneDrive: sincroniza `node_modules` (dezenas de milhares de arquivos) e o `.env`; causa lentidão de testes e risco de vazamento. Recomendação: mover o projeto para uma pasta fora do OneDrive (o Git já é o backup).

## 6. Novos endpoints

| Método e rota | Acesso |
|---|---|
| `GET /api/v1/admin/payment-incidents?status=OPEN\|RESOLVED` | OWNER, MANAGER |
| `POST /api/v1/admin/payment-incidents/:id/resolve` `{ resolution }` | OWNER, MANAGER + CSRF |
| `GET /api/v1/admin/privacy-requests?status=…` | OWNER, MANAGER |
| `POST /api/v1/admin/privacy-requests/:id/status` `{ status, note }` | OWNER, MANAGER + CSRF |
| `GET /api/v1/customers/orders/:code` | cliente dono do pedido |
| `GET /api/v1/customers/privacy-requests` | cliente autenticado |
| `POST /api/v1/admin/products` aceita `initialVariant` | OWNER, MANAGER + CSRF |

Migrations novas: `016_payment_incidents`, `017_privacy_request_tracking`, `018_data_retention`. Aplicar com `npm run db:migrate` usando a credencial de migração (não a do runtime). **Não aplicadas em nenhum banco real.**

## 7. Critérios para iniciar vendas reais

| # | Critério | Situação |
|---|---|---|
| 1 | Críticos corrigidos e testados | Parcial — C1, C3 e C4 validados localmente; C2 aguarda autorização |
| 2 | Mercado Pago validado em teste | **Não** — sem credenciais de sandbox |
| 3 | Consistência pagamento/pedido/estoque demonstrada | Sim em PostgreSQL real com eventos simulados; **não** com o provedor real |
| 4 | Integração PostgreSQL passando | Sim (68/68) |
| 5 | Fluxos administrativos essenciais | Implementados; falta teste manual em navegador |
| 6 | Pedidos de privacidade acompanháveis | Sim; prazos dependem de D3 |
| 7 | Credenciais de produção protegidas | **Não** — ver §4 |
| 8 | Configurações de produção verificadas | Não reverificadas nesta etapa (crons, `CRON_SECRET`, SuperFrete, e-mail, Cloudinary) |
| 9 | Sem riscos críticos sem tratamento ou decisão | D1–D7 em aberto |
| 10 | Monitoramento e recuperação de incidentes | Parcial — ocorrências registradas e visíveis; alerta ativo depende de D2 |

## 8. Próximos passos sugeridos (em ordem)

1. Autorizar e executar §4 (credenciais).
2. Configurar credenciais de sandbox e homologar: criação de preferência com expiração e exclusões, pagamento PIX aprovado, pagamento após expiração, reenvio de webhook (N7), estorno.
3. Decidir D2, D3, D4 e D6.
4. Teste manual do painel e do checkout em navegador (desktop e celular).
5. Aplicar migrations 016–018 primeiro em um branch do Neon e depois em produção, com backup prévio.
