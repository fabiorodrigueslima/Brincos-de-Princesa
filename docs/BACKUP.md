# Backup do banco de dados

O Neon guarda o histórico do banco por pouco tempo no plano grátis. Se a conta do Neon for perdida, invadida ou apagada, esse histórico vai junto. Por isso existe uma **cópia diária fora do Neon**.

## Como funciona

| O quê | Como |
|---|---|
| Quando | Todo dia às **03:17** (horário de Brasília), pelo GitHub Actions (`.github/workflows/backup.yml`). Também dá para rodar na hora: **Actions → Backup do banco → Run workflow**. |
| Quem lê o banco | O usuário **`brinco_backup`**, que **só consegue ler**: não altera nem apaga nada, e no máximo 2 conexões. |
| O que é copiado | Todo o esquema `app` (produtos, pedidos, clientes, estoque, auditoria etc.), no formato do `pg_dump`. |
| Proteção | A cópia é **criptografada (AES-256)** antes de sair da máquina do GitHub, porque tem dados de clientes (LGPD). Sem a **senha do backup**, o arquivo não serve para nada. |
| Onde fica | Em **Actions → (uma execução) → Artifacts**, por **30 dias**. O repositório é privado. |
| Se falhar | O GitHub manda e-mail para o Fábio. A cópia também falha de propósito se vier incompleta. |

Segredos no GitHub (*Settings → Secrets and variables → Actions*): `NEON_BACKUP_URL` (conexão do `brinco_backup`) e `BACKUP_PASSPHRASE` (senha do backup). O script `tmp/backup-preparar.ps1` cria os dois.

> ⚠️ **A senha do backup precisa ficar guardada também fora do GitHub** (no gerenciador de senhas). O GitHub não deixa ler um segredo de volta. Sem ela, não há como abrir as cópias.

## Como restaurar

Use em último caso, por exemplo se o banco do Neon for perdido. Peça ajuda se puder.

1. **Baixe a cópia:** GitHub → **Actions → Backup do banco** → abra a execução do dia desejado → em **Artifacts**, baixe `backup-banco-...` e descompacte. Vem um arquivo `brincos-AAAA-MM-DDTHHMMZ.dump.gpg`.
2. **Abra a criptografia** (o Git for Windows já traz o `gpg`). Ele pede a senha do backup:
   ```bash
   gpg --output brincos.dump --decrypt brincos-AAAA-MM-DDTHHMMZ.dump.gpg
   ```
3. **Crie um banco vazio** no Neon (ou um projeto novo) e restaure com a conexão do **dono** desse banco:
   ```bash
   pg_restore --no-owner --no-privileges --dbname="CONEXAO_DO_DONO" brincos.dump
   ```
4. **Recrie o usuário do site** (`brinco_app`) com uma senha nova e dê a ele as permissões que estão nas migrations (`database/migrations`, comandos `GRANT`). Como a cópia é feita sem permissões, esse passo é obrigatório; peça ajuda.
5. Troque o `DATABASE_URL` no Netlify para o banco novo e faça um novo deploy.

## Teste de restauração

Uma cópia que nunca foi aberta não é garantia. **Uma vez por mês**, teste com `tmp/backup-testar.ps1`. Ele baixa a cópia mais recente, abre e restaura num banco **local** temporário, conta as linhas e apaga tudo no final.
