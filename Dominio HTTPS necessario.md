# Domínio e HTTPS para o TVOT

Este guia liga os endereços públicos do TVOT à EC2 e configura HTTPS. Você
precisa de um domínio próprio, uma EC2 já criada e o Elastic IP associado a
ela. Para criar a instância, consulte [EC2 necessario.md](./EC2%20necessario.md).

Usaremos dois endereços:

- `app.seudominio.com` para o frontend.
- `api.seudominio.com` para a API.

Substitua esses exemplos pelo seu domínio real em todos os passos.

## 1. Criar os registros DNS

No local onde você administra o domínio (Route 53 ou outro registrador), crie
dois registros **A**:

| Nome/Host | Valor |
|---|---|
| `app` | Elastic IP associado à EC2 |
| `api` | O mesmo Elastic IP |

Por exemplo, se o domínio for `minhaempresa.com.br`, os nomes completos serão
`app.minhaempresa.com.br` e `api.minhaempresa.com.br`.

A alteração pode levar alguns minutos ou mais para aparecer. O certificado só
poderá ser criado depois que os dois nomes apontarem para o Elastic IP.

## 2. Preparar o Nginx

O Nginx recebe as visitas na EC2 e as encaminha para os containers. O guia
[EC2 necessario.md](./EC2%20necessario.md) explica como liberar HTTP e HTTPS no
Security Group. Agora instale o Nginx e o Certbot na EC2:

```bash
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx
```

O Certbot solicitará o certificado depois que o DNS, o Nginx e os containers
estiverem prontos.

No terminal SSH da EC2, crie o arquivo de configuração:

```bash
sudo nano /etc/nginx/sites-available/tvot
```

Cole o conteúdo abaixo, trocando os nomes dos servidores pelo domínio real:

```nginx
server {
    listen 80;
    server_name app.seudominio.com;
    client_max_body_size 301m;

    location / {
        proxy_pass http://127.0.0.1:4010;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name api.seudominio.com;
    client_max_body_size 301m;

    location / {
        proxy_pass http://127.0.0.1:3010;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }
}
```

Salve com **Ctrl+O**, **Enter** e saia com **Ctrl+X**. Ative a configuração e
teste:

```bash
sudo ln -s /etc/nginx/sites-available/tvot /etc/nginx/sites-enabled/tvot
sudo nginx -t
```

Se aparecer `syntax is ok` e `test is successful`, recarregue o Nginx:

```bash
sudo systemctl reload nginx
```

O limite de 301 MiB permite o upload de arquivos de até 300 MiB aceito pelo
backend, com uma pequena margem para o request multipart.

## 3. Informar os endereços ao TVOT

No arquivo `back/.env` da EC2, configure os endereços sem acrescentar
`/api`:

```dotenv
PUBLIC_API_BASE_URL="https://api.seudominio.com"
CORS_ORIGIN="https://app.seudominio.com"
```

Troque pelos endereços reais. O frontend usa `PUBLIC_API_BASE_URL` durante a
compilação da imagem, então defina esse valor antes de executar o comando
`docker compose ... build` do [guia da EC2](./EC2%20necessario.md).

## 4. Criar o certificado HTTPS

Depois que o DNS apontar corretamente, o Nginx estiver configurado e os
containers da aplicação estiverem ativos, gere o certificado gratuito do
Let's Encrypt:

```bash
sudo certbot --nginx \
  -d app.seudominio.com \
  -d api.seudominio.com
```

Responda às perguntas do Certbot. Se for perguntado, escolha redirecionar as
visitas HTTP para HTTPS. Confirme a renovação automática:

```bash
sudo certbot renew --dry-run
```

## 5. Testar no navegador

- `https://app.seudominio.com` — tela do TVOT.
- `https://api.seudominio.com/api/docs` — documentação da API.
- `https://api.seudominio.com/api/openapi.json` — resposta de saúde da API.

Se o Certbot falhar, confira se os dois registros DNS apontam para o Elastic IP
e se as portas 80 e 443 estão liberadas no Security Group da EC2.
