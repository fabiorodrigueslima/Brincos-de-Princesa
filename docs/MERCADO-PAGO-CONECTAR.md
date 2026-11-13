# Conectar Mercado Pago pelo painel

A dona da loja conecta a **própria conta** do Mercado Pago em **Painel → Configurações → Pagamentos**, sem enviar senha ou chave a ninguém. O site recebe a autorização direto do Mercado Pago (OAuth com PKCE) e guarda as chaves **cifradas** (AES-256-GCM). A chave de cifragem fica só na hospedagem.

## Parte 1 — Desenvolvedor (uma vez só, com a sua conta)

1. Entre em **https://www.mercadopago.com.br/developers/panel/app** com a **sua** conta e clique em **Criar aplicação**.
   - Nome: `Brinco de Princesa - Loja`
   - Tipo de solução: **Pagamentos online**; produto: **Checkout Pro**
   - Plataforma: **Não** (sistema próprio)
2. Na aplicação → **Editar** (ou *Configurações avançadas*):
   - **URLs de redirecionamento**: `https://www.brincosdeprincesa.com.br/api/v1/admin/payments/mercado-pago/callback`
   - **PKCE**: **ativado**
3. Em **Webhooks / Notificações**:
   - URL de produção: `https://www.brincosdeprincesa.com.br/api/v1/webhooks/payments/mercado-pago`
   - Evento: **Pagamentos**
   - Copie a **assinatura secreta** (vai em `MERCADO_PAGO_WEBHOOK_SECRET`).
4. Em **Credenciais de produção**, anote o **Client ID** (número) e o **Client Secret**.

Variáveis na hospedagem (Netlify, produção). O Claude grava por script, sem colar em formulário:

| Variável | Valor | Secreta? |
|---|---|---|
| `MERCADO_PAGO_CLIENT_ID` | Client ID da aplicação | não |
| `MERCADO_PAGO_CLIENT_SECRET` | Client Secret da aplicação | 🔒 |
| `MERCADO_PAGO_WEBHOOK_SECRET` | assinatura secreta do webhook | 🔒 |
| `PAYMENT_TOKEN_KEY` | 32 bytes aleatórios em base64, gerados uma vez | 🔒 |
| `PAYMENT_PROVIDER` | `mercado-pago` | não |

⚠️ **Não perca nem troque a `PAYMENT_TOKEN_KEY`.** Sem ela, a conexão salva fica ilegível e a dona precisa conectar de novo.

A conexão funciona **mesmo no modo catálogo**, então a Neide pode conectar antes de ligar as vendas.

## Parte 2 — Dona da loja

1. Entre no painel → **Configurações** → **Pagamentos** → **Conectar Mercado Pago**.
2. Faça login na **sua** conta do Mercado Pago e toque em **Autorizar**.
3. Você volta ao painel com a mensagem *"Conta do Mercado Pago conectada"*.
4. Escolha as formas de pagamento (**Pix**, **crédito** com parcelas, **débito** e **boleto**) e clique em **Salvar**.
5. O banco em que o dinheiro cai é escolhido **no app do Mercado Pago** (*Seu perfil → Dados da conta*), não no site.

## Como funciona por dentro

- **Retorno do Mercado Pago:** o cookie do painel é *SameSite=strict* e não acompanha o redirecionamento. Por isso, quem prova qual administrador iniciou a conexão é o `state`: aleatório, de uso único e válido por 10 minutos. Só o hash dele fica no banco.
- **Renovação:** a autorização vale 180 dias. O site renova sozinho quando faltam 30 dias, guardando o novo `refresh_token`. Se a renovação falhar, o painel avisa para **Conectar de novo**.
- **Desconectar:** o botão apaga as chaves do banco. Para revogar também do lado do Mercado Pago: app do Mercado Pago → *Segurança* → *Aplicações conectadas*.
- **Formas de pagamento:** viram exclusões do Checkout Pro (Pix = `bank_transfer`; lotérica, `atm`, nunca é oferecida) e o limite de parcelas.
- **Boleto:** a página de pagamento fecha junto com a reserva, como sempre. O boleto gerado ali vale 3 dias. Quando o Mercado Pago avisa que há um boleto pendente, a reserva da peça passa a ir até o vencimento + 4 dias (prazo de compensação do banco), com limite de 10 dias. Pix e cartão não estendem a reserva.
- **Acesso:** só o cargo **OWNER** vê e altera os pagamentos, e cada ação fica no `audit_logs`.
