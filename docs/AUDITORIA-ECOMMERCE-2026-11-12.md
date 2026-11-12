# Auditoria do e-commerce — 12/11/2026

O que falta para a **Brinco de Princesa** vender pelo site. A análise usou o site no ar (`www.brincosdeprincesa.com.br`), a API pública, o código e as variáveis cadastradas na Vercel. A segurança já foi tratada na [auditoria de 08/11](AUDIT-2026-11-08.md).

## Resumo

A parte técnica da loja está **pronta e testada**: carrinho, checkout, Pix e cartão pelo Mercado Pago, reserva de estoque, conta da cliente, painel de pedidos, e-mails automáticos e páginas legais. O que impede as vendas hoje está **fora do código**:

| Área | Situação |
|---|---|
| Código da loja | ✅ Pronto (lint e testes aprovados) |
| Site no ar | ✅ Modo catálogo, banco funcionando |
| **Catálogo** | ❌ **1 peça real**; as outras 4 são de demonstração |
| **Contas e integrações** | ❌ Mercado Pago, e-mail, frete e tarefas automáticas não configurados |
| **Textos legais** | ⚠️ Escritos para o modo catálogo e sem endereço completo |
| **Pós-venda** | ⚠️ Sem código de rastreio nem aviso de "pedido enviado" |
| Divulgação | ⚠️ Sem medição de visitas e sem Google Search Console |

---

## 1. Catálogo (o mais urgente)

Mesmo em modo catálogo, isto aparece hoje para quem visita o site e para o Google.

**1.1 Peças de demonstração publicadas.** Das 5 peças no ar, 4 são de teste e usam fotos de exemplo:
- Anel Textura Demo
- Brinco Floral em Resina (demo)
- Colar Forma Demo
- Pulseira Gesto Demo

Elas também estão no `sitemap.xml`, então **o Google pode indexá-las**.
→ Arquivar as 4 no painel (**Produtos → Arquivar**). Elas saem do site e do sitemap.

**1.2 Só existe uma peça real**, o *Brinco Transpassado Folha de Quina* (R$ 110,00; 3 em estoque). Para abrir uma loja, o mínimo razoável são de **10 a 20 peças**, com pelo menos 2 ou 3 por categoria (Brincos, Anéis, Colares, Pulseiras).
→ A cliente precisa cadastrar as peças pelo painel.

**1.3 Dados incompletos na peça real:**

| Campo | Situação | Por que importa |
|---|---|---|
| Fotos | só 1 | Joia vende pela foto: o ideal são 3 a 5 (frente, detalhe, no corpo, embalagem) |
| Peso (g) | vazio | Necessário quando o frete passar a ser calculado pelos Correios ou pelo SuperFrete |
| Medidas, materiais, cuidados | vazios | Hoje essas informações estão misturadas na descrição; nos campos próprios, elas aparecem organizadas na página |
| Título e descrição para o Google | vazios | Melhoram o resultado na busca e a prévia no WhatsApp |
| Prazo de produção | 0 dias | Se a peça é feita sob encomenda, informe o prazo real |

As 4 peças de demonstração também não têm peso.

**1.4 Páginas vazias no menu e no sitemap.** **Coleções** não tem nenhuma coleção cadastrada, **Cursos** não tem nenhum curso e **Promoções** não tem nenhuma peça em promoção. Quem clica nessas páginas encontra uma página vazia.
→ Cadastrar conteúdo ou esconder essas páginas até haver conteúdo.

## 2. Contas e integrações (bloqueiam as vendas)

O passo a passo completo está em [PASSO-A-PASSO-LIGAR-VENDAS.md](PASSO-A-PASSO-LIGAR-VENDAS.md). Hoje a Vercel tem **só as variáveis do modo catálogo**:

| Etapa | O que falta | Quem faz |
|---|---|---|
| Mercado Pago | Credenciais de produção, webhook e 2FA na conta | Cliente (Neide), com você |
| Frete | Definir o valor fixo, o frete grátis (se houver), o prazo e a retirada | Cliente decide, você cadastra |
| E-mails (Resend) | Conta, domínio verificado e chave. **O domínio não tem nenhum registro de e-mail** (sem MX, SPF, DKIM ou DMARC); sem eles, os e-mails da loja caem no spam ou nem saem | Você, no Resend e no registro.br |
| Tarefas automáticas | `CRON_SECRET` e as duas tarefas no cron-job.org | Você |
| Plano da Vercel | O plano **Hobby** é só para uso não comercial. Com vendas, os termos exigem o **Pro** (US$ 20/mês) | Decisão da cliente |
| Modo de vendas | `SITE_MODE=commerce`, redeploy e **Ligar vendas** no painel | Você, por último |

## 3. Parte legal

**3.1 Os textos legais descrevem o modo catálogo.** Termos, Privacidade e Trocas dizem que *"o site é um catálogo"* e que *"os pedidos são combinados pelo WhatsApp"*. Com o checkout ligado, eles precisam passar a descrever:
- a compra pelo site;
- o pagamento pelo Mercado Pago (Pix e cartão);
- o frete e o prazo;
- a reserva de estoque e a expiração do pedido não pago;
- os serviços que recebem dados da cliente: Mercado Pago, Resend, Vercel, Neon (banco) e Cloudinary (fotos).

**3.2 Falta o endereço físico completo.** O Decreto 7.962/2013 (art. 2º) exige, em lojas online, o **endereço físico e eletrônico** de quem vende. Hoje o site mostra só "Brasília – DF". Se a cliente não quiser divulgar o endereço de casa, ela pode usar um endereço comercial ou uma caixa postal.
→ Completar no `frontend/src/config/contact.js`.

**3.3 Nota fiscal.** Antes de vender, confirme com a contadora como o CNPJ da cliente vai emitir nota para as vendas do site. Muitos MEIs são dispensados para venda a pessoa física, mas é preciso confirmar.

**3.4 E-mail de contato.** O site usa um Gmail pessoal. Quando o domínio estiver no Resend, vale criar um endereço da loja, como `contato@brincosdeprincesa.com.br`, que transmite mais confiança.

## 4. Pós-venda

**4.1 Sem código de rastreio.** O painel muda o pedido para **Enviado**, mas não tem um campo para o código dos Correios.

**4.2 Sem e-mail de "pedido enviado".** A cliente final só recebe os e-mails de *pedido recebido* e *pagamento confirmado*. Para saber que o pedido foi enviado, ela precisa entrar na página do pedido.

→ Melhoria de código recomendada antes de abrir as vendas: um campo de rastreio no painel e um e-mail **"Seu pedido foi enviado"** com o link dos Correios. Isso evita muitas mensagens de *"cadê meu pedido?"* no WhatsApp.

**4.3 Etiquetas manuais.** As etiquetas dos Correios continuam sendo feitas por fora. Isso funciona bem para poucos pedidos por semana.

**4.4 Backup do banco.** O backup externo continua pendente (item M2 da auditoria de 08/11). Com vendas, o banco passa a guardar pedidos e pagamentos, então o backup deixa de ser opcional.

## 5. Divulgação e crescimento (depois de abrir)

| Item | Situação | Sugestão |
|---|---|---|
| Medição de visitas | Não existe | Usar o **Vercel Web Analytics** ou o Plausible, que não usam cookies nem exigem aviso de cookies |
| Google Search Console | Não verificado | Cadastrar o domínio e enviar o `sitemap.xml` (gratuito) |
| Google Shopping / Merchant Center | Não existe | Gera um feed de produtos; vale a pena com 10 ou mais peças |
| Cupons de desconto | O banco já tem as tabelas, mas o painel e o checkout não usam | Implementar quando quiser fazer campanhas |
| Avaliações de clientes | Não existe | Ajuda na conversão; pode ser feito depois |
| Lista de e-mails / novidades | Não existe | O Resend tem envio de campanhas |

Hoje o site **não tem rastreadores de terceiros**. Isso é bom para a LGPD: não há necessidade de banner de cookies.

## 6. O que já está pronto

- Carrinho, checkout com reserva de estoque e pedido com código público.
- Pix e cartão pelo Mercado Pago (boleto excluído de propósito, porque demora para compensar), com webhook verificado e tratamento de pagamento atrasado, duplicado ou estornado.
- Frete de valor fixo, frete grátis acima de um valor e retirada no local.
- Conta da cliente: cadastro, ativação, recuperação de senha e histórico de pedidos.
- Painel com produtos, fotos (Cloudinary), estoque, categorias, coleções, pedidos, equipe com níveis de acesso, ocorrências de pagamento, pedidos LGPD e o botão de ligar e desligar as vendas.
- E-mails automáticos com fila e novas tentativas; aviso de nova venda para a loja.
- SEO básico: sitemap, robots, títulos por página e prévia da peça no WhatsApp.
- Páginas de Privacidade, Termos e Trocas, com nome e CNPJ de quem vende.
- Botão de WhatsApp em todas as páginas e as redes sociais da marca.

---

## Ordem recomendada

**Agora (sem custo, só no painel):**
1. Arquivar as 4 peças de demonstração.
2. Completar a peça real (fotos, peso, medidas, materiais, cuidados, SEO e prazo).
3. Cadastrar mais peças (meta: 10 a 20).
4. Esconder Cursos, Coleções e Promoções enquanto estiverem vazias, ou preenchê-las.

**Antes de ligar as vendas:**
5. Cliente: decidir os valores de frete, o plano Pro da Vercel e o endereço que vai aparecer no site.
6. Contadora: confirmar como fica a nota fiscal.
7. Resend e DNS do domínio; Mercado Pago com 2FA; cron-job.org (seguir o passo a passo).
8. Código: campo de rastreio, e-mail de "pedido enviado", endereço completo e textos legais para o modo de vendas.
9. Backup externo do banco.
10. Ligar as vendas e fazer uma **compra de teste real** de valor baixo.

**Depois de abrir:**
11. Google Search Console, medição de visitas e, mais adiante, cupons e Google Shopping.
