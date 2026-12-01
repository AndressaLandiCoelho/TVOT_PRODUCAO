# Básico do Docker

Guia rápido para trabalhar com os containers do TVOT pelo PowerShell, na raiz do projeto.

## Conferir a instalação do docker ne

```powershell
docker --version
docker compose version
docker info
```

Se `docker info` não conectar, abra o Docker Desktop e espere o serviço iniciar.

## Subir o backend e o banco local

O `compose.yaml` local sobe o MySQL e a API. Ele espera que exista `back/.env`.
Na primeira configuração, crie o arquivo e ajuste os segredos:

```powershell
Copy-Item .\back\.env.example .\back\.env
```

Depois de editar `back/.env`, suba os serviços:

```powershell
docker compose --env-file .\back\.env -f .\compose.yaml up -d --build
```

Para subir somente um serviço:

```powershell
docker compose --env-file .\back\.env -f .\compose.yaml up -d mysql
docker compose --env-file .\back\.env -f .\compose.yaml up -d --build api
```

A API local fica em `http://localhost:3010`. O MySQL fica disponível na porta `3307` do computador.

## Subir o frontend

### Desenvolvimento local

Com o backend local rodando, abra outro terminal:

```powershell
Set-Location .\front
npm ci
npm start
```

O frontend Angular fica em `http://localhost:4010`. Para voltar à raiz no mesmo terminal:

```powershell
Set-Location ..
```

### Frontend em container

O `compose.production.yaml` inclui `frontend` e `api`, mas é a configuração de produção: requer variáveis de produção, incluindo `PUBLIC_API_BASE_URL`, `AWS_REGION` e `S3_MEDIA_BUCKET`. Não é o Compose recomendado para desenvolvimento local.

Com essas variáveis configuradas em `back/.env`, é possível subir somente o frontend:

```powershell
docker compose --env-file .\back\.env -f .\compose.production.yaml up -d --build frontend
```

Para subir o frontend e a API dessa configuração:

```powershell
docker compose --env-file .\back\.env -f .\compose.production.yaml up -d --build frontend api
```

Para reiniciar somente o frontend de produção, sem reconstruir a imagem:

```powershell
docker compose --env-file .\back\.env -f .\compose.production.yaml restart frontend
```

Se você alterou o código do frontend e precisa gerar uma nova imagem, reconstrua e recrie o container:

```powershell
docker compose --env-file .\back\.env -f .\compose.production.yaml up -d --build frontend
```

O frontend em container fica em `http://:4010`. A API também precisa estar configurada para alcançar o banco e os serviços externos definidos no ambiente de produção.

## Ver containers e acompanhar os serviços

Ver todos os containers em execução, inclusive de outros projetos:

```powershell
docker ps
```

Ver também os containers parados:

```powershell
docker ps -a
```

Ver os serviços deste projeto e seu estado:

```powershell
docker compose --env-file .\back\.env -f .\compose.yaml ps
```

Ver logs de todos os serviços ou acompanhar somente a API:

```powershell
docker compose --env-file .\back\.env -f .\compose.yaml logs
docker compose --env-file .\back\.env -f .\compose.yaml logs -f api
docker compose --env-file .\back\.env -f .\compose.yaml logs -f mysql
```

Use `Ctrl+C` para parar de acompanhar os logs; isso não para os containers.

## Iniciar, parar e reconstruir

```powershell
# Iniciar os serviços já criados
docker compose --env-file .\back\.env -f .\compose.yaml start

# Parar sem remover os containers
docker compose --env-file .\back\.env -f .\compose.yaml stop

# Reiniciar um serviço
docker compose --env-file .\back\.env -f .\compose.yaml restart api

# Reconstruir a imagem e recriar os serviços
docker compose --env-file .\back\.env -f .\compose.yaml up -d --build

# Parar e remover os containers e a rede do Compose
docker compose --env-file .\back\.env -f .\compose.yaml down
```

`down` preserva os volumes com os dados do MySQL e da mídia. **Não use `down -v` a menos que queira apagar esses dados.**

## Outros comandos úteis

```powershell
# Ver imagens baixadas/construídas
docker images

# Ver volumes, incluindo os dados persistentes
docker volume ls

# Abrir um shell no container da API
docker compose --env-file .\back\.env -f .\compose.yaml exec api sh

# Executar o seed do administrador
docker compose --env-file .\back\.env -f .\compose.yaml exec api npm run prisma:seed

# Ver uso de CPU e memória dos containers
docker stats

# Ver detalhes de um container (troque pelo nome ou ID)
docker inspect <container>
```

Para apagar containers parados e imagens sem uso, use `docker system prune`. Leia a confirmação antes de aceitar; não use `--volumes` se quiser preservar dados.
