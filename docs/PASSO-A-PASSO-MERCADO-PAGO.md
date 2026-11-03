# Passo a passo: Mercado Pago da loja

Guia para fazer **junto com a Neide**, na conta Mercado Pago **dela** (a conta que vai receber o dinheiro das vendas).

Fazer este guia **não liga as vendas**. O site continua em modo catálogo até tudo da Parte 4 estar pronto. Pode fazer com calma.

> **Regra de ouro:** o *Access Token* e a *Assinatura secreta* são como a senha da conta de recebimento.
> Nunca mande por WhatsApp, e-mail ou print. Copie e cole direto no lugar certo.
> Se um deles vazar, entre em **Credenciais** no Mercado Pago e clique em **Renovar**.

---

## Parte 1: criar a aplicação (uma vez só)

1. Com a Neide, entre em **mercadopago.com.br** com a conta dela. A conta precisa estar verificada, com documento e dados conferidos.
2. Abra **https://www.mercadopago.com.br/developers/panel/app** (*Suas integrações*).
3. Clique em **Criar aplicação**:
   - Nome: `Brinco de Princesa - site`
   - Tipo de pagamento: **Pagamentos online**
   - Produto: **Checkout Pro**
4. Confirme. A aplicação aparece na lista: abra ela.

## Parte 2: pegar as credenciais

Dentro da aplicação há dois tipos de credencial:

| Tipo | Começa com | Para quê | Onde vai |
|---|---|---|---|
| **Teste** | `TEST-` ou é de um *usuário de teste* | Testar com pagamentos de mentira | Só no `.env` do computador |
| **Produção** | `APP_USR-` | Receber dinheiro de verdade | Só na Vercel |

Do site, só usamos o **Access Token**. *Public Key*, *Client ID* e *Client Secret* **não são usados**.

1. **Credenciais de produção**: o Mercado Pago pede para ativar. Informe o ramo (acessórios/joias) e o site `https://www.brincosdeprincesa.com.br`. Depois copie o **Access Token** e cole na Vercel (Parte 3).
2. **Credenciais de teste**: copie o **Access Token** de teste e cole no `backend/.env` do computador, na linha `MERCADO_PAGO_ACCESS_TOKEN=` (tire o `# ` do começo da linha).

## Parte 3: cadastrar o aviso de pagamento (webhook)

É como o Mercado Pago avisa o site de que um pagamento foi aprovado.

1. Na aplicação, abra **Webhooks** → **Configurar notificações**.
2. Em **Modo de produção**, coloque exatamente esta URL:

   ```
   https://www.brincosdeprincesa.com.br/api/v1/webhooks/payments/mercado-pago
   ```

3. Em eventos, marque só **Pagamentos**.
4. Salve. Aparece uma **Assinatura secreta**, um código longo de cerca de 64 caracteres. Copie e cole na Vercel.

**Observação:** o botão de *testar/simular* notificação vai dar erro enquanto o site estiver em modo catálogo. É normal: o site recusa pagamentos de propósito até a loja abrir.

### Onde colar na Vercel

Projeto do site → **Settings** → **Environment Variables** → **Add New**. Em cada uma, marque **Sensitive** e o ambiente **Production**:

| Nome | Valor |
|---|---|
| `MERCADO_PAGO_ACCESS_TOKEN` | Access Token de **produção** (`APP_USR-...`) |
| `MERCADO_PAGO_WEBHOOK_SECRET` | Assinatura secreta da Parte 3 |
| `MERCADO_PAGO_API_URL` | `https://api.mercadopago.com` |

**Não mude** `SITE_MODE` nem `PAYMENT_PROVIDER` agora. Eles ficam como estão até a Parte 4.

## Parte 4: o que ainda falta antes de vender pelo site

- [ ] Páginas legais com CNPJ ou CPF (Privacidade, Termos, Trocas)
- [ ] Frete: conta no SuperFrete e configuração
- [ ] Serviço de envio de e-mails (confirmação de pedido)
- [ ] Verificar se o plano da Vercel suporta as tarefas automáticas (expirar reservas, enviar e-mails)
- [ ] Testes com as credenciais de teste: pagamento aprovado, recusado, pendente e estorno
- [ ] Uma compra real de valor baixo, conferindo pedido, pagamento e estoque
- [ ] Só então: `SITE_MODE=commerce` e `PAYMENT_PROVIDER=mercado-pago` na Vercel

Detalhes técnicos: [`MERCADO-PAGO.md`](MERCADO-PAGO.md) e [`../DEPLOY.md`](../DEPLOY.md).
