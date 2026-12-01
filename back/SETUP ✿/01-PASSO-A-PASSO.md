<!-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ -->
# TVOT backend — como rodar depois de abrir no VS Code

Este arquivo é para desenvolvimento local. Para publicar frontend e API em
produção na AWS, use o guia da raiz [EC2 necessario.md](../../EC2%20necessario.md).

## 1. O que instalar na máquina (uma vez) ⚞^. .^⚟
| Ferramenta | Para que serve | Como conferir |
|---|---|---|
| Node.js 20 LTS ou superior | executar o NestJS | `node -v` |
| Git | versionamento | `git --version` |
| Docker Desktop | subir o MySQL 8 sem instalar nada | `docker --version` |
| VS Code | editor | — |

## 3. ✶⋆.˚✶⋆.˚✶⋆.˚ Extensões do VS Code ✶⋆.˚✶⋆.˚✶⋆.˚
- **Prisma** (Prisma.prisma) — realce e formatação do `schema.prisma`
- **Docker** (ms-azuretools.vscode-docker)
- **Database Client** (cweijan.vscode-database-client2) — ver as tabelas do MySQL
- **REST Client** (humao.rest-client) — executa o arquivo `SETUP/requests.http`
- **Jest Runner** — roda testes com um clique
- **DotENV** e **Error Lens** — conforto

## 3. Passo a passo (na raiz do projeto, no terminal do VS Code)

### Rodar tudo pelo Docker

```powershell
Copy-Item .\back-2\.env.example .\back-2\.env
# Edite .env e defina JWT_SECRET e SEED_ADMIN_PASSWORD; para uso fora do ambiente local, troque também MYSQL_ROOT_PASSWORD.
docker compose --env-file .\back\.env up --build -d
docker compose --env-file .\back\.env logs -f api
```

O Compose sobe o MySQL e a API; a API espera o banco ficar pronto e aplica as
migrations antes de iniciar. Para criar o primeiro admin:

```powershell
docker compose --env-file .\back\.env exec api npm run prisma:seed
```

A API fica em `http://localhost:3010`. Os dados do MySQL e os arquivos enviados
ficam em volumes Docker persistentes. Para parar os serviços sem apagar esses
dados, use `docker compose --env-file .\back-2\.env down`. Para apagar também
os volumes, use `docker compose --env-file .\back-2\.env down -v`.

Para iniciar o frontend durante o desenvolvimento, use outro terminal:

```powershell
Set-Location .\front
npm ci
npm start
```

O frontend local fica em `http://localhost:4010`; a API local fica em
`http://localhost:3010`.

### Rodar a API localmente (opcional)

Se o container da API estiver rodando, pare somente a API na raiz do projeto
antes de iniciar outra na mesma porta. Deixe o container MySQL ligado.

```powershell
docker compose --env-file .\back-2\.env stop api
```

```bash
cd back-2

# ☆ ★ ✮ instalar o que o projeto precisa ☆ ★ ✮
npm ci

# ☆ ★ ✮ Agora vamos preparar as variáveis de ambiente ☆ ★ ✮
cp .env.example .env          # ☆ ★ ✮ No PowerShell, use: Copy-Item .env.example .env ☆ ★ ✮
# ☆ ★ ✮ Abra o .env e troque JWT_SECRET (com pelo menos 32 caracteres) e SEED_ADMIN_PASSWORD ☆ ★ ✮
# ☆ ★ ✮ Pra criar um segredo, rode: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))" ☆ ★ ✮

# ☆ ★ ✮ subir apenas o MySQL definido no compose.yaml da raiz ☆ ★ ✮
docker compose --env-file .env -f ../compose.yaml up -d mysql
# ☆ ★ ✮ Na primeira vez, acompanhe os logs do MySQL ☆ ★ ✮
# docker compose --env-file .env -f ../compose.yaml logs -f mysql

# ☆ ★ ✮ Agora geramos o cliente Prisma e criamos as tabelas ☆ ★ ✮
npx prisma generate
npx prisma migrate deploy

# ☆ ★ ✮ criar o primeiro admin ☆ ★ ✮
npx prisma db seed

# ☆ ★ ✮ Se o admin estiver desativado, use o mesmo seed para ativá-lo novamente ☆ ★ ✮
npm run admin:activate

# ☆ ★ ✮ Para restaurar a senha do admin inicial para SEED_ADMIN_PASSWORD ☆ ★ ✮
npm run admin:reset-password

# ☆ ★ ✮ Para restaurar os papéis padrão do admin (ADMIN + EDITOR) ☆ ★ ✮
npm run admin:reset-role

# ☆ ★ ✮ Rode todos os testes ☆ ★ ✮
npm test

# ☆ ★ ✮ Rode somente os testes HTTP de integração ☆ ★ ✮
npm run test -- app.integration.spec.ts

# ☆ ★ ✮ E agora é só subir a API ☆ ★ ✮
npm run start:dev             # ☆ ★ ✮ A API fica em http://localhost:3010 ☆ ★ ✮
```

O teste `app.integration.spec.ts` sobe a aplicação Nest e faz requisições HTTP
com Supertest. Ele verifica a integração HTTP da aplicação; ainda não existe um
script `npm run test:e2e` nem uma suíte E2E completa.

## 4. Testando a API

Para produção com os dois containers (frontend e API), RDS, S3 e HTTPS, use
sempre [EC2 necessario.md](../../EC2%20necessario.md), não os comandos locais desta página.

Abra `SETUP/requests.http` (extensão REST Client) e execute as requisições de cima para baixo:
login → criar usuário → gerar token do player → criar conteúdos → publicar → criar uma programação → adicionar os conteúdos publicados na ordem desejada → abrir o link da programação na TV.

No calendário, escolha a programação e os conteúdos publicados para definir em
quais dias e horários a TV pode exibi-los. Se o conteúdo ainda não estiver na
programação, ele será adicionado ao fim da sequência.

Fluxo mínimo com curl:
```bash
# ☆ ★ ✮ login  uau☆ ★ ✮
curl -s -X POST localhost:3010/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@tvot.local","password":"SUA_SENHA_DO_SEED"}'
# ☆ ★ ✮ copie o accessToken e use: -H "Authorization: Bearer <accessToken>" ☆ ★ ✮

# ☆ ★ ✮ crie a programação primeiro e copie seu id; depois gere o link dela (aparece uma única vez) ☆ ★ ✮
curl -s -X POST localhost:3010/programs -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" -d '{"name":"TVs escritório"}'
curl -s -X POST localhost:3010/programs/<programId>/player-link -H "Authorization: Bearer <accessToken>"

# ☆ ★ ✮ playlist da TV (rota pública) ☆ ★ ✮
curl -i localhost:3010/player/<token>
```

## 5. ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ Comandos do dia a dia ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★
| Comando | O que faz |
|---|---|
| `docker compose up -d` / `docker compose down` | liga / desliga API e MySQL (dados ficam nos volumes) |
| `npm run start:dev` | API com recarga automática |
| `npm test` / `npm run test:watch` | todos os testes |
| `npm run test -- app.integration.spec.ts` | testes HTTP de integração da aplicação |
| `npx prisma migrate dev --name <nome>` | cria migração após mudar o `schema.prisma` |
| `npx prisma studio` | interface web para ver/editar o banco |
| `npm run build` | compila para `dist/` |

## 6. Problemas comuns
- **`Can't reach database server`**: o container não subiu. `docker compose ps` e `docker compose logs mysql`.
- **`JWT_SECRET deve ter pelo menos 32 caracteres`**: ajuste o `.env`.
- **Upload grande falha**: a API aceita arquivos de até 300 MiB e guarda os bytes no armazenamento de mídia, não numa coluna MySQL. Em produção, confira também o limite do Nginx (`client_max_body_size`) no guia [EC2 necessario.md](../../EC2%20necessario.md); não aumente limites do MySQL sem um erro real do banco.
- **Erro de tipos do Prisma (`Module '@prisma/client' has no exported member`)**: rode `npx prisma generate`.
- **Porta 3306 ocupada**: o compose local publica MySQL em 3307; confira `MYSQL_PORT` e a `DATABASE_URL`.
- **HTTP 401 em tudo**: faltou o cabeçalho `Authorization: Bearer ...`.
<!-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ -->
