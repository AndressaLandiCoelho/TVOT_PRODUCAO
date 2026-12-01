<!-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ -->
# ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ Programações, relatórios e conta ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★

Os endpoints abaixo exigem autenticação JWT e papel `EDITOR` ou `ADMIN`, exceto
quando indicado. Os contratos seguem as camadas existentes: DTO/controller,
caso de uso, porta de domínio e adaptador Prisma.

## ✿ Paginação e erros ✿

Listas aceitam `page` e `pageSize`, com página inicial `1`, tamanho padrão `20`
e máximo de `100`. O deslocamento máximo é de 100.000 itens. As rotas
`GET /users`, `/programs`, `/publications`,
`/schedule`, `/schedule/program/:programId/expired-publications` e
`/reports/publications` retornam:

```json
{
  "items": [],
  "page": 1,
  "pageSize": 20,
  "total": 0,
  "totalPages": 0
}
```

O calendário mantém `entries` como nome da coleção e também inclui os metadados
de paginação. O player é uma exceção intencional: `GET /player/:token` devolve
a playlist completa para que a reprodução/rotação não seja interrompida por
paginação.

Erros HTTP seguem `{ "error": "VALIDATION_ERROR", "message": "...", "fields": {} }`.
`fields` é opcional e mapeia nomes de campos para mensagens; respostas de erro
não incluem `statusCode`.

## ✿ Programações ✿

Uma programação é uma playlist nomeada de conteúdos publicados. A posição do
conteúdo define a ordem de reprodução. O calendário define quais conteúdos da
programação podem ser exibidos em cada dia e janela.

| Método | Rota | Contrato |
|---|---|---|
| `GET` | `/programs?page=1&pageSize=20` | Lista programações e conteúdos em sequência, paginadas |
| `POST` | `/programs` | `{ "name": "TVs escritório" }` |
| `PATCH` | `/programs/:id` | `{ "name"?: "...", "active"?: true }` |
| `POST` | `/programs/:id/publications` | `{ "publicationIds": [1, 2] }` |
| `DELETE` | `/programs/:id/entries/:entryId` | Remove um conteúdo da sequência |
| `POST` | `/programs/:id/player-link` | Gera ou troca o link público da programação |

O token autenticado identifica o criador da programação. Apenas conteúdos
publicados podem ser adicionados. O mesmo conteúdo pode ser reutilizado em
programações diferentes.

## ✿ Conteúdo do tipo mensagem ✿

`POST /publications` recebe `multipart/form-data`. Conteúdos novos já são
criados publicados (`READY`) e podem ser adicionados a programações. Para
`type: "MESSAGE"`, envie apenas `title` e `content`; não envie arquivo ou
duração. A mensagem ainda precisa ser agendada no calendário como os demais
conteúdos. O `content` é retornado pela API e enviado ao player.
O texto aceita até 900 caracteres, aproximadamente um minuto de leitura
confortável.

## ✿ Calendário de exibição ✿

`GET /schedule?from=2026-11-01&to=2026-11-30&programId=8&page=1&pageSize=20`
retorna o envelope paginado; cada item inclui `title`, `startMinute` e
`endMinute`, além dos horários formatados.

`GET /schedule/calendar?date=2026-11-23&programId=8&page=1&pageSize=20`
devolve o calendário de um dia para uma programação, incluindo detalhes das
publicações em cada agendamento. A resposta contém `date`, `programId`,
`programName`, `entries` e metadados de paginação; cada entrada traz
`title`, `startMinute`, `endMinute`, horários formatados e uma publicação com
`display` e `mediaUrl` (rota autenticada `/media/:id` para pré-visualização).
O identificador interno do arquivo não é retornado.

`POST /schedule` recebe `publicationId`, `programId`, `date`, `startTime`,
`endTime` e, opcionalmente, `turnSeconds`. O conteúdo precisa estar publicado.
Se ainda não estiver na programação escolhida, a API o adiciona ao fim da
sequência antes de criar o agendamento. Agendamentos com o mesmo conteúdo e
programação não podem ter janelas sobrepostas. Conteúdos diferentes podem ter
janelas sobrepostas no mesmo programa; o player alterna os itens ativos usando
`turnSeconds` até o fim das janelas. Para `MESSAGE`, a janela inteira determina
quanto tempo a faixa fica visível; `turnSeconds` não altera sua duração.

Agendamentos antigos que não puderam ser associados sem ambiguidade a uma única
programação ficam sem `programId`: continuam visíveis no calendário, mas não
são enviados ao player até serem associados editando o agendamento.

##  ✿ Player da programação ✿

`POST /programs/:id/player-link` gera um token exclusivo da programação. O valor
é exibido uma única vez em `token` e `playerUrl`. Gerar novamente invalida o link
anterior.

`GET /player/:token` é público e devolve os conteúdos publicados que pertencem à
programação identificada pelo token e estão dentro de uma janela ativa no
horário atual, na ordem definida na programação. A resposta inclui `content`
para mensagens. Cada item usa `id`, `display.seconds`,
`display.naturalSeconds`, `mediaUrl` e `linkUrl`; o `mediaFileId` não é exposto.
O front mantém mensagens fixas na faixa inferior e alterna os demais conteúdos
na área superior. `pollSeconds` reduz o intervalo de consulta até a próxima
transição de horário (com limite de 30 segundos). Fora de qualquer janela,
retorna uma lista vazia. Programações pausadas também retornam uma lista vazia.
A TV solicita a mídia usando a `mediaUrl` retornada, no formato
`/player/:token/media/:mediaId`.

##  ✿Relatório de participações ✿ 

`GET /reports/publications?from=YYYY-MM-DD&to=YYYY-MM-DD&page=1&pageSize=20` retorna os
agendamentos no período, com conteúdo, autor, horário e estado da
participação. Os filtros opcionais são `query`, `authorId` e
`status` (`DRAFT` ou `READY`).

Alterações e remoções de agendamento guardam uma fotografia do vínculo anterior
em `schedule_entry_history`. A listagem inclui esses registros como
`participationStatus: "Encerrada"`. Isso representa vínculo de agenda, não
confirma reprodução ou audiência na TV.

##  ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ Senha da própria conta ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★

`PATCH /users/me/password` aceita:

```json
{
  "currentPassword": "senha atual",
  "newPassword": "nova senha com letras e números"
}
```

A API verifica a senha atual, aplica a política de senha do domínio e guarda
somente o hash.

##  ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ Redefinição administrativa de senha ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★

`PATCH /users/:id/password` exige papel `ADMIN` e não recebe corpo. A resposta
contém `{ "temporaryPassword": "..." }`; a senha é gerada aleatoriamente,
armazenada apenas como hash e retornada para exibição única ao administrador.
Compartilhe-a com o usuário por um canal seguro. O usuário pode alterá-la em
seu perfil.

## ✿✿✿ Migração ✿✿✿

Depois de atualizar o código, aplique a migration no ambiente configurado:

```powershell
npx prisma migrate deploy
npx prisma generate
```
<!-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ -->
