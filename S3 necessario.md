# S3 para as mídias do TVOT

O S3 é o espaço privado onde a API do TVOT guarda imagens e vídeos enviados
pelos usuários. Este guia cobre somente o bucket e a permissão necessária.
Para criar a EC2, consulte [EC2 necessario.md](./EC2%20necessario.md).

## 1. Escolher a região

No Console da AWS, escolha uma região e anote o nome, por exemplo `sa-east-1`.
Use a mesma região da EC2 e, de preferência, do RDS para simplificar a
configuração.

## 2. Criar o bucket

1. No Console, procure **S3** e clique em **Create bucket / Criar bucket**.
2. Escolha um nome globalmente exclusivo, por exemplo
   `tvot-midias-suaempresa-2026`. Se o nome já estiver ocupado, acrescente
   outro identificador.
3. Escolha a região anotada acima.
4. Mantenha **Block all public access / Bloquear todo acesso público** ativado.
   O bucket deve permanecer privado.
5. Mantenha a criptografia padrão ativada e crie o bucket.
6. Anote o nome exato e a região; serão usados no `back-2/.env`.

## 3. Criar a permissão da aplicação

O TVOT precisa ler, gravar e apagar objetos do prefixo `media/`. A permissão
será dada à IAM Role da EC2 — não é necessário criar access keys.

1. No Console, abra **IAM → Policies → Create policy**.
2. Selecione **JSON** e cole a política abaixo.
3. Substitua `NOME_DO_BUCKET` pelo nome exato que criou na etapa anterior.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::NOME_DO_BUCKET/media/*"
    }
  ]
}
```

4. Clique em **Next**, chame a política de `TVOT-S3-Midias` e crie-a.
5. Abra **IAM → Roles → Create role**.
6. Escolha **AWS service** e **EC2** como serviço/caso de uso.
7. Anexe `TVOT-S3-Midias`, avance e dê à role o nome `TVOT-EC2-S3-Role`.
8. No serviço EC2, selecione a instância TVOT e escolha **Actions → Security →
   Modify IAM role**. Associe `TVOT-EC2-S3-Role`.

Se a instância EC2 ainda não existir, crie o bucket e a política agora e associe
a role depois de criar a instância, seguindo [EC2 necessario.md](./EC2%20necessario.md).

## 4. Preencher o `.env`

Na EC2, o arquivo `back-2/.env` precisa conter:

```dotenv
MEDIA_STORAGE_DRIVER="s3"
AWS_REGION="REGIAO_ESCOLHIDA"
S3_MEDIA_BUCKET="NOME_EXATO_DO_BUCKET"
S3_MEDIA_PREFIX="media"
```

Troque os exemplos pelos valores reais. A região deve ser a mesma do bucket.
Não adicione `AWS_ACCESS_KEY_ID` ou `AWS_SECRET_ACCESS_KEY`: a aplicação usa a
IAM Role associada à EC2.

Se mudar `S3_MEDIA_PREFIX`, atualize também o final do ARN na política
(`media/*`) para corresponder ao novo prefixo.

## 5. Conferir segurança

- Mantenha **Block all public access** ativo no bucket.
- Não crie access keys para colocar no `.env`.
- A política acima permite acesso somente a objetos dentro do bucket e prefixo
  indicados.
- As mídias são entregues pela API; não é necessário tornar o bucket público.
