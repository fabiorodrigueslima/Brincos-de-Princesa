# Passo a passo: ligar as vendas pelo site

O carrinho, o checkout e o pagamento já estão programados e testados. Para a loja vender sozinha, faltam **contas e configurações**, todas feitas fora do código. Siga na ordem. Nada muda para as clientes até a **Etapa 6**.

> **Onde ficam as configurações:** Netlify → projeto do site → **Project configuration** → **Environment variables**. Depois de mudar, faça um novo deploy (**Deploys → Trigger deploy**) para valerem.
> Em cada variável, escolha o ambiente **Production**. Marque **Sensitive** nas que forem segredo (🔒).
> Depois de mudar variáveis, faça **Redeploy** (aba Deployments → ⋯ → Redeploy) para valerem.

---

## Etapa 1: Mercado Pago (pagamentos)

Siga o guia [`PASSO-A-PASSO-MERCADO-PAGO.md`](PASSO-A-PASSO-MERCADO-PAGO.md) com a Neide. No fim, o Netlify deve ter:

| Variável | Valor |
|---|---|
| `PAYMENT_PROVIDER` | `mercado-pago` |
| `MERCADO_PAGO_ACCESS_TOKEN` 🔒 | Access Token de **produção** (`APP_USR-...`) |
| `MERCADO_PAGO_WEBHOOK_SECRET` 🔒 | Assinatura secreta do webhook, que **não** começa com `APP_USR-` |
| `MERCADO_PAGO_API_URL` | `https://api.mercadopago.com` |

## Etapa 2: frete (valor fixo + retirada)

Combine com a Neide os valores. Exemplo:

| Variável | Exemplo | O que faz |
|---|---|---|
| `SHIPPING_PROVIDER` | `configurable` | Frete de valor fixo |
| `SHIPPING_FIXED_PRICE` | `25.00` | Valor do frete para todo o Brasil (use **ponto**, não vírgula) |
| `SHIPPING_FREE_ABOVE` | `250.00` | Frete grátis a partir deste valor. Deixe **vazio** para nunca ter frete grátis. |
| `SHIPPING_ESTIMATED_DAYS` | `10` | Prazo que aparece para a cliente, em dias |
| `SHIPPING_LOCAL_PICKUP` | `true` | Mostra a opção de retirar sem frete |
| `SHIPPING_LOCAL_PICKUP_LABEL` | `Retirada em Brasília (combinar pelo WhatsApp)` | Texto da opção de retirada |

A Neide gera a etiqueta dos Correios por fora, como já faz hoje.

## Etapa 3: e-mails automáticos (Resend)

São os e-mails de **pedido recebido**, **pagamento confirmado**, **recuperação de senha** e o aviso **"Nova venda paga no site"** para a Neide.

1. Crie uma conta em **https://resend.com** (plano grátis: 3.000 e-mails por mês).
2. **Domains** → **Add Domain** → `brincosdeprincesa.com.br`.
3. O Resend mostra 3 ou 4 registros DNS. Coloque cada um no **registro.br**: entre com a conta do domínio → **brincosdeprincesa.com.br** → **DNS** → **Editar zona** → **Nova entrada**. Copie **Tipo**, **Nome** e **Valor** exatamente como o Resend mostra. Depois salve.
4. Volte ao Resend e clique em **Verify**. Pode levar de alguns minutos a algumas horas.
5. **API Keys** → **Create API Key** → nome `site`, permissão **Sending access** → copie a chave (começa com `re_`).

| Variável | Valor |
|---|---|
| `EMAIL_PROVIDER` | `resend` |
| `RESEND_API_KEY` 🔒 | A chave `re_...` |
| `EMAIL_FROM` | `Brinco de Princesa <pedidos@brincosdeprincesa.com.br>` |
| `EMAIL_REPLY_TO` | `neidemcoelho978@gmail.com` (quando a cliente responder, vai para a Neide) |
| `OPS_ALERT_EMAIL` | `neidemcoelho978@gmail.com` (onde chegam os avisos de venda e problemas) |

## Etapa 4: tarefas automáticas (cron-job.org)

O site precisa ser "chamado" de tempos em tempos para enviar os e-mails da fila e liberar peças de pedidos não pagos.

1. Crie uma senha longa para as tarefas: use um gerador de senhas com **40 caracteres ou mais**, só letras e números. Guarde num lugar seguro.
2. No Netlify, crie `CRON_SECRET` 🔒 com essa senha.
3. Crie uma conta grátis em **https://cron-job.org** e crie **2 tarefas** (*Create cronjob*):

| Tarefa | URL | Frequência |
|---|---|---|
| Enviar e-mails | `https://www.brincosdeprincesa.com.br/api/internal/jobs/send-emails` | A cada **1 minuto** |
| Liberar reservas | `https://www.brincosdeprincesa.com.br/api/internal/jobs/expire-orders` | A cada **5 minutos** |

Em cada uma, abra **Advanced** → **Headers** → adicione:
- Chave: `Authorization`
- Valor: `Bearer ` seguido da senha do passo 1 (com um espaço depois de `Bearer`)

Enquanto o site estiver em modo catálogo, essas tarefas respondem "503". **É normal.**

## Etapa 5: trocar para o modo de vendas

1. No Netlify, mude `SITE_MODE` de `catalog` para `commerce`, **por último**, depois de todas as outras configurações (senão a API não sobe).
2. Faça **Redeploy**.
3. Abra o site. O topo deve mostrar **Carrinho**, e as peças, o botão **Adicionar ao carrinho**.

Se o site não abrir depois do Redeploy, provavelmente faltou alguma variável das Etapas 1 a 4. O site recusa subir pela metade, de propósito. Volte `SITE_MODE` para `catalog`, faça Redeploy e confira as variáveis.

## Etapa 6: ligar as vendas no painel

1. Entre no painel → **Configurações**.
2. Em **Vendas pelo site**, todos os itens de **Integrações** devem estar ✅.
3. Clique em **Ligar vendas**. Se ainda faltar algo, o painel diz o quê.

## Etapa 7: compra de teste real

1. Faça uma compra de **valor baixo** com seu próprio cartão ou Pix.
2. Confira:
   - o pedido aparece em **Pedidos** no painel como **pago**;
   - chegou o e-mail de pedido recebido e o de pagamento confirmado;
   - a Neide recebeu o aviso **"Nova venda paga no site"**;
   - o estoque da peça diminuiu.
3. Estorne pelo app do Mercado Pago, se quiser.

## Para pausar as vendas a qualquer momento

Painel → **Configurações** → **Desligar vendas**. O catálogo continua no ar, mas ninguém finaliza compras. Para voltar, **Ligar vendas**.
