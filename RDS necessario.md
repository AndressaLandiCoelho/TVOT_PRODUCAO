# RDS MySQL para o TVOT

O RDS é o serviço da AWS que hospeda o banco MySQL do TVOT. Neste guia, você
cria o banco e permite que apenas a EC2 da aplicação se conecte a ele.
Para preparar a EC2, consulte [EC2 necessario.md](./EC2%20necessario.md).

## 1. Criar o banco

1. No Console da AWS, procure **RDS** e clique em **Create database / Criar
   banco de dados**.
2. Escolha **Standard create** e **MySQL**. Selecione uma versão MySQL 8
   disponível.
3. Escolha capacidade e armazenamento de acordo com o uso esperado e o
   orçamento. Para avaliação, uma configuração pequena pode servir como início;
   confira preço, limites e opções disponíveis na sua região.
4. Defina um nome para a instância do banco, por exemplo `tvot-db`.
5. Crie um usuário administrador do banco (por exemplo, `tvot_admin`) e uma
   senha forte. Guarde ambos em local seguro.
6. Se houver campo **Initial database name / Nome inicial do banco**, preencha
   `tvot`. A aplicação espera um banco com esse nome.

## 2. Manter o banco privado e permitir acesso da EC2

Na seção de conectividade:

1. Selecione a mesma **VPC** usada pela instância EC2 do TVOT.
2. Marque **Not publicly accessible / Não acessível publicamente**.
3. Escolha ou crie um Security Group para o banco, por exemplo
   `tvot-rds-firewall`.
4. Configure a regra de entrada do grupo para permitir **MySQL/Aurora**, porta
   `3306`, com origem no Security Group da EC2 (`tvot-ec2-firewall`).
   Selecione o grupo da EC2 na origem; não use `0.0.0.0/0` nem um endereço
   público como origem.
5. Crie o banco e aguarde até o estado ficar **Available / Disponível**.

O RDS e a EC2 precisam estar na mesma região e VPC para que essa conexão
privada funcione.

## 3. Copiar o endpoint

Abra os detalhes do banco e copie o campo **Endpoint**. Ele será parecido com:

```text
tvot-db.abc123.sa-east-1.rds.amazonaws.com
```

O endpoint é só o nome do servidor: não copie `https://`. Na URL de conexão do
Prisma, acrescente `:3306` depois do endpoint.

## 4. Configurar a API

No arquivo `back-2/.env` da EC2, preencha `DATABASE_URL` com o usuário, senha,
endpoint e nome do banco:

```dotenv
DATABASE_URL="mysql://tvot_admin:SENHA@ENDPOINT_RDS:3306/tvot"
```

Por exemplo, substitua `ENDPOINT_RDS` pelo endereço copiado na etapa 3. Se a
senha tiver caracteres especiais (`@`, `:`, `/`, `#`), codifique-os para uso
em uma URL. Para uma implantação inicial, pode ser mais simples criar uma senha
forte com letras e números.

## 5. Backups e segurança

- Ative backups automáticos do RDS e escolha uma retenção adequada.
- Não marque o banco como publicamente acessível.
- Não abra a porta 3306 para a Internet.
- Guarde a senha do banco em local seguro; não a envie para o Git nem a reutilize
  como senha do administrador do TVOT.
