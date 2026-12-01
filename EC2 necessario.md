# EC2 com Ubuntu e Docker Compose

Este arquivo trata somente da instância EC2: criar o computador Ubuntu na AWS,
instalar Docker e colocar o código do TVOT nele. Nesta opção, **não se cria um
cluster ECS**: o Docker Compose executa a API e o frontend diretamente na EC2.

Como o TVOT também precisa de banco, espaço para imagens/vídeos e um endereço
seguro para os usuários, configure estes itens nos guias separados:

1. [S3 necessario.md](./S3%20necessario.md) — bucket e permissão para a EC2
   salvar mídias.
2. [RDS necessario.md](./RDS%20necessario.md) — banco MySQL.
3. [Dominio HTTPS necessario.md](./Dominio%20HTTPS%20necessario.md) — DNS,
   Nginx e certificado HTTPS.

Leia também o aviso de custos no Console da AWS. EC2, discos, RDS e endereços
IPv4 públicos podem gerar cobranças. Os tamanhos abaixo são sugestões iniciais;
confira os preços da sua região.

## 1. Criar a instância EC2

1. Entre no [Console da AWS](https://console.aws.amazon.com/) e escolha uma
   região no canto superior. Anote a região: use a mesma para EC2, RDS e S3.
2. Procure **EC2** e clique em **Launch instance / Executar instância**.
3. Dê o nome `tvot`.
4. Em **Application and OS Images**, selecione **Ubuntu Server 24.04 LTS**,
   arquitetura **64-bit x86**.
5. Em **Instance type**, `t3.large` (2 vCPU e 8 GiB de memória) é um ponto de
   partida para compilar as imagens do projeto na própria EC2. Instâncias
   menores podem custar menos, mas a compilação pode ficar sem memória.
6. Em **Key pair**, crie e baixe uma chave, por exemplo `tvot-ec2-key.pem`.
   Guarde o arquivo com cuidado: ele permite entrar no Ubuntu, e a AWS não
   poderá entregá-lo novamente.
7. Em **Network settings**, crie um Security Group chamado
   `tvot-ec2-firewall` com estas regras de entrada:

   | Tipo | Origem | Motivo |
   |---|---|---|
   | SSH | **My IP / Meu IP** | Administração do Ubuntu, somente do seu endereço. |
   | HTTP | `0.0.0.0/0` | Acesso web e validação do certificado. |
   | HTTPS | `0.0.0.0/0` | Acesso seguro ao TVOT. |

   Não abra as portas 3010, 4010 ou 3306. Se usar IPv6, libere HTTP e HTTPS
   para IPv6 também.
8. Em armazenamento, use como início um disco de **30 GiB gp3**. Os vídeos
   ficarão no S3, mas a EC2 ainda precisa de espaço para Ubuntu, Docker e logs.
9. Clique em **Launch instance / Executar instância**.

### Reservar um IP fixo

Um endereço IP público comum pode mudar quando a instância é parada e ligada.
Para o domínio continuar apontando para a EC2, associe a ela um Elastic IP:

1. Na página **EC2**, abra **Elastic IPs**.
2. Clique em **Allocate Elastic IP address / Alocar endereço IP elástico**.
3. Selecione o IP criado e escolha **Actions → Associate Elastic IP address**.
4. Escolha a instância `tvot` e confirme.

Anote esse endereço. Ele será usado no guia de [domínio e HTTPS](./Dominio%20HTTPS%20necessario.md).
Confira as cobranças vigentes da AWS para endereços IPv4 públicos.

## 2. Conectar ao Ubuntu

No Windows, abra o **PowerShell** no seu computador e execute o comando abaixo.
Troque o caminho se salvou a chave em outra pasta e substitua o IP pelo Elastic
IP anotado:

```powershell
ssh -i "$HOME\Downloads\tvot-ec2-key.pem" ubuntu@SEU_ELASTIC_IP
```

Use o **Elastic IP** ou o **Public IPv4 address** que aparece nos detalhes da
instância. Não use o **Private IPv4 address** (por exemplo, um endereço
`172.31.x.x`): esse endereço só funciona dentro da rede da AWS.

Se o SSH disser que a chave está **“too open”** ou **“unprotected”**, não é
necessário criar outra chave. No PowerShell, restrinja a leitura do arquivo à
sua conta do Windows:

```powershell
$keyPath = "$HOME\Downloads\tvot-ec2-key.pem"
icacls.exe $keyPath /inheritance:r
icacls.exe $keyPath /grant:r "$($env:USERNAME):(R)"
icacls.exe $keyPath
```

Se a chave estiver em outra pasta, ajuste o valor de `$keyPath`. O último
comando deve mostrar sua conta com permissão de leitura. Depois, tente o
comando `ssh` novamente. Não envie o arquivo `.pem` para ninguém.

Na primeira conexão, pode aparecer uma pergunta sobre confiar no servidor.
Digite `yes` e pressione Enter. Se houver timeout, confira se a regra SSH do
Security Group permite o seu IP atual. Se o seu IP mudou, atualize a regra
**My IP** no Console da AWS.

Os próximos comandos são executados no terminal Ubuntu depois que a conexão SSH
abrir.

## 3. Preparar o Ubuntu e instalar Docker

Atualize o sistema e instale as ferramentas usadas nos próximos passos:

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y ca-certificates curl git
```

O Docker executará a API e o frontend em containers. Instale o Docker Engine e
o plugin Compose:

```bash
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
```

Confira se a instalação terminou:

```bash
sudo docker version
sudo docker compose version
```

Os dois comandos devem mostrar os números das versões instaladas.

## 4. Baixar o projeto e preparar o `.env`

Na EC2, crie uma pasta para o projeto. Troque `URL_DO_REPOSITORIO` pela URL
real do Git:

```bash
sudo mkdir -p /opt/tvot
sudo chown "$USER":"$USER" /opt/tvot
cd /opt/tvot
git clone URL_DO_REPOSITORIO .
```

Se o repositório for privado, configure uma credencial de implantação com
acesso somente de leitura. Não coloque uma senha ou token pessoal diretamente
no comando `git clone` nem em arquivo que possa ser enviado ao Git.

Crie o arquivo de configuração de produção:

```bash
cp back/.env.example back/.env
nano back/.env
```

O editor `nano` abre no terminal. Use as setas para navegar; salve com
**Ctrl+O**, **Enter** e saia com **Ctrl+X**.

O TVOT precisa de valores do RDS, S3 e domínio. Configure os valores seguindo
os guias indicados:

```dotenv
DATABASE_URL="mysql://USUARIO:SENHA@ENDPOINT_RDS:3306/tvot"
JWT_SECRET="SEGREDO_ALEATORIO"
JWT_EXPIRES_IN_SECONDS=3600
PORT=3010
NODE_ENV=production
MEDIA_ROOT="/app/storage/media"
MEDIA_STORAGE_DRIVER="s3"
AWS_REGION="REGIAO_AWS"
S3_MEDIA_BUCKET="NOME_DO_BUCKET"
S3_MEDIA_PREFIX="media"
PUBLIC_API_BASE_URL="https://api.seudominio.com"
CORS_ORIGIN="https://app.seudominio.com"
SEED_ADMIN_EMAIL="admin@seudominio.com"
SEED_ADMIN_PASSWORD="SENHA_FORTE_DO_ADMIN"
```

- Para `DATABASE_URL`, use o usuário, a senha, o endpoint e o nome do banco
  anotados no [guia do RDS](./RDS%20necessario.md). Senhas com caracteres como
  `@`, `:`, `/` ou `#` precisam ser codificadas para uso em uma URL.
- Para região, bucket e permissões, siga o [guia do S3](./S3%20necessario.md).
- Para `PUBLIC_API_BASE_URL` e `CORS_ORIGIN`, use os endereços reais definidos
  no [guia de domínio e HTTPS](./Dominio%20HTTPS%20necessario.md). Mantenha
  `https://` e não acrescente `/api`.
- Gere `JWT_SECRET` com `openssl rand -base64 48` no terminal da EC2 e copie o
  resultado entre as aspas.
- Escolha uma senha forte para o primeiro administrador e guarde-a em local
  seguro. O `SEED_ADMIN_PASSWORD` será usado na etapa de criação inicial da
  conta.

Salve e restrinja o acesso ao arquivo, que contém senhas:

```bash
chmod 600 back/.env
```

## 5. Iniciar o TVOT

Antes de continuar, confira que concluiu o banco RDS e o bucket/permissão S3.
No guia de domínio, configure os registros DNS e o Nginx; deixe a emissão do
certificado para depois de iniciar os containers. Os endereços do domínio
precisam estar definidos no `.env` antes da compilação do frontend.

Na pasta `/opt/tvot`, compile os containers:

```bash
cd /opt/tvot
docker compose --env-file back-2/.env -f compose.production.yaml build
```

Esse processo pode levar alguns minutos. Se terminar sem erro, aplique as
migrações que criam/atualizam as tabelas no RDS:

```bash
docker compose --env-file back-2/.env -f compose.production.yaml run --rm --no-deps api npx prisma migrate deploy
```

Agora inicie os containers:

```bash
docker compose --env-file back-2/.env -f compose.production.yaml up -d
```

Na primeira instalação, crie o usuário administrador configurado no `.env`:

```bash
docker compose --env-file back-2/.env -f compose.production.yaml run --rm --no-deps api npx prisma db seed
```

Rode o seed apenas para a criação inicial do administrador; não é necessário
executá-lo a cada reinicialização.

Confira os containers e os logs:

```bash
docker compose --env-file back-2/.env -f compose.production.yaml ps
docker compose --env-file back-2/.env -f compose.production.yaml logs --tail=100 api
```

Quando os containers estiverem ativos e o DNS configurado, finalize o
certificado HTTPS seguindo o [guia de domínio e HTTPS](./Dominio%20HTTPS%20necessario.md).

## 6. Manutenção básica

Para consultar logs:

```bash
cd /opt/tvot
docker compose --env-file back-2/.env -f compose.production.yaml logs --tail=100 api
docker compose --env-file back-2/.env -f compose.production.yaml logs --tail=100 frontend
```

Ao publicar uma atualização, faça primeiro um backup do RDS. Depois atualize o
código, reconstrua os containers, aplique as migrações e reinicie:

```bash
cd /opt/tvot
git pull
docker compose --env-file back-2/.env -f compose.production.yaml build
docker compose --env-file back-2/.env -f compose.production.yaml run --rm --no-deps api npx prisma migrate deploy
docker compose --env-file back-2/.env -f compose.production.yaml up -d
```

Não execute `prisma migrate reset` no banco de produção: esse comando apaga
dados. Guarde a chave `.pem` e o arquivo `.env` em local seguro e não os envie
para o Git.
