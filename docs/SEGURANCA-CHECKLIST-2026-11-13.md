# Checklist de segurança antes de lançar — 13/11/2026

Os 20 itens da lista *"20 coisas para o Claude antes de lançar seu app"*, verificados no código, no banco e no site no ar. ✅ já estava protegido · 🔧 reforçado neste PR · ⚠️ pendente (fora do código).

| # | Item | Situação | Como está no projeto |
|---|---|---|---|
| 1 | Esconder API keys | ✅ | Segredos só nas variáveis da hospedagem (marcados como secretos). O navegador só recebe `VITE_API_BASE_URL` e `VITE_SITE_URL`. Busca em `frontend/dist`: **nenhum** segredo. A verificação de segredos do Netlify também não acusou nada. |
| 2 | Limpar secrets do Git | ✅ | `.gitignore` bloqueia `.env*`, chaves e certificados. Busca nos **55 commits** do histórico: **0** ocorrências (tokens do Mercado Pago, Resend e Neon, URLs com senha, chaves privadas). |
| 3 | Usar apenas Public Key no DB | ✅ | Item pensado para Supabase/Firebase, em que o navegador fala direto com o banco. Aqui o navegador **nunca** acessa o banco: tudo passa pela API, e nenhuma chave de banco vai para o site. |
| 4 | Ativar RLS | ✅ (equivalente) | Sem acesso direto do navegador, o controle é feito por **papéis do PostgreSQL**: o site usa `brinco_app` (não é superusuário, não cria tabelas, não lê o histórico de migrations, `PUBLIC` sem nenhuma permissão) e o dono da loja só vê os próprios dados pela API. |
| 5 | Criptografia de dados | ✅ | TLS até o banco (`verify-full`), HTTPS em todo o site, senhas em scrypt, chaves do Mercado Pago cifradas com AES-256-GCM (chave fora do banco), tokens de sessão e de links guardados só como hash SHA-256 e o Neon cifra o disco. |
| 6 | Auth server-side | ✅ | Sessões no servidor (token aleatório, só o hash no banco), validadas a cada requisição. Nada de JWT no navegador. |
| 7 | Restringir acessos | ✅ | Cargos OWNER, MANAGER e FULFILLMENT em todas as rotas do painel (pagamentos e equipe só para OWNER). A cliente só vê os próprios pedidos (testado). |
| 8 | Bloquear Mass Assignment | ✅ | Todo corpo de requisição passa por esquema `zod` com `.strict()` (recusa campos extras), e o código só usa os campos validados. O perfil da cliente aceita apenas nome e telefone; o cargo de administrador só é definido no convite pela dona. As 4 rotas sem esquema não recebem dados (logout, conectar e desconectar). 🔧 **Reforço no banco:** o site não consegue mais alterar o cargo (`papel`) de um administrador, mesmo se houver uma falha no código. |
| 9 | Proteger cookies | ✅ | `HttpOnly`, `Secure`, prefixo `__Host-`, `SameSite=strict` (painel) e `lax` (loja), mais token CSRF com verificação de origem. |
| 10 | Hash nas senhas | ✅ | scrypt (N=32768) com sal, comparação em tempo constante e hash fictício para contas que não existem (não revela quais e-mails existem). |
| 11 | Rate limit | ✅ + 🔧 | Limites guardados no PostgreSQL (valem entre todas as cópias da função): site 300/15 min, login e cadastro 5–10/15 min, checkout, pedidos e recuperação, além do bloqueio progressivo de login por rede e por conta. 🔧 **Novos:** aviso de pagamento (webhook) 600/15 min e tarefas automáticas 60/15 min. |
| 12 | Bot protection | ✅ + 🔧 | Rate limit, bloqueio progressivo de login e respostas iguais para e-mails que existem e que não existem. 🔧 **Novo (14/11):** desafio anti-robô **Cloudflare Turnstile** (gratuito) no cadastro, no "esqueci a senha" da cliente e do painel e no pedido de ativação. O servidor confere cada token direto na Cloudflare (uso único, formulário certo) e recusa se a Cloudflare não responder. Liga só quando as duas chaves estão no Netlify. |
| 13 | Queries parametrizadas | ✅ | Todas as consultas usam `$1, $2…`. Os poucos trechos SQL montados no código são constantes internas, nunca dados do usuário. |
| 14 | Validação dos inputs | ✅ | `zod` em corpo, parâmetros e consultas: formatos, tamanhos máximos, CEP, e-mail, valores em centavos. Corpo JSON limitado a 100 KB. |
| 15 | Evitar vazamento de conteúdo | ✅ | Erros genéricos para o usuário (sem pilha nem mensagem interna em produção), respostas sem hashes nem tokens (testado), páginas do painel com `noindex` e `robots.txt` bloqueando as áreas privadas. |
| 16 | Restringir uploads | ✅ | Só JPEG, PNG e WebP, com checagem dos bytes reais do arquivo (*magic bytes*), até 4–5 MB, só OWNER e MANAGER e confirmação direto na Cloudinary antes de aceitar. |
| 17 | Limitar respostas de API | ✅ | Paginação com máximos (48 peças, 24 cursos, 50 no painel) e `LIMIT` nas consultas internas. |
| 18 | Security headers | ✅ | CSP restritiva (`script-src 'self'` mais apenas `challenges.cloudflare.com` para o anti-robô, `frame-ancestors 'none'`), HSTS com subdomínios, `nosniff`, `Referrer-Policy` e `Permissions-Policy`, conferidos no site no ar. |
| 19 | Forçar HTTPS | ✅ | `http://` → `https://` (301/308), HSTS de 1 ano e certificado automático no Netlify. |
| 20 | Scan de dependências | ✅ + 🔧 | Dependabot semanal, `.npmrc` sem scripts de instalação, assinaturas verificadas e lockfile só do registro oficial. 🔧 **Novo:** o CI falha se houver vulnerabilidade **alta ou crítica** em dependência de produção (`npm audit --omit=dev`). Hoje: **0**. |

## Itens que você destacou

- **Rate limit:** já existia em todas as rotas públicas e de login. As duas lacunas (webhook e tarefas) foram fechadas.
- **Mass assignment:** protegido pelos esquemas estritos. Agora também é **impossível pelo banco** promover alguém a dona da loja.
- **Webhook sem verificação:** **não existe**. Todo aviso do Mercado Pago passa por: assinatura HMAC-SHA256 com a chave secreta, verificação de horário (recusa avisos com mais de 10 minutos, contra repetição), consulta direta do pagamento ao Mercado Pago (o site nunca confia no conteúdo do aviso) e conferência de valor e moeda. Avisos repetidos são ignorados (idempotência). As tarefas automáticas exigem `CRON_SECRET`, comparado em tempo constante.
- **Banco de dados aberto:**
  - ✅ O site usa um usuário com o **mínimo de permissões**. 🔧 Agora ele também **não consegue apagar nem reescrever** a auditoria, os movimentos de estoque e o histórico dos pedidos: se o site fosse invadido, os rastros ficariam.
  - ✅ Conexão só com TLS e senha forte, trocada nesta semana.
  - ⚠️ O Neon aceita conexões de qualquer endereço (*IP restrictions: None set*). Como o site roda em servidores do Netlify com IPs variáveis, restringir por IP não é viável no plano atual. Por isso a proteção fica na **senha forte, no TLS e no mínimo privilégio**.
  - ✅ **Data API do Neon:** conferida pelo próprio banco em 14/11, sem nenhum papel (`authenticator`, `anonymous`, `authenticated`), esquema ou permissão dela. O banco não fica exposto por HTTP.
  - ✅ Senha do dono do banco (`neondb_owner`) trocada em 14/11. Ela não fica guardada no site nem no Netlify; só é usada para rodar migrations.

## Pendências fora do código
1. ~~Neon: confirmar a Data API desligada e trocar a senha do `neondb_owner`.~~ Feito em 14/11.
2. Anti-robô: código pronto; falta cadastrar as chaves do Turnstile no Netlify.
3. ~~Backup externo do banco.~~ Cópia diária criptografada no GitHub Actions, com usuário só-leitura (`docs/BACKUP.md`).
