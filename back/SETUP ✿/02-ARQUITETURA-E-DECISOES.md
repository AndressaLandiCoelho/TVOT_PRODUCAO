<!-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ -->
# ☆ ★ ✮ ★ ☆ ☆ ★ ✮ ★ ☆ ☆ ★ ✮ ★ ☆ Arquitetura e decisões ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆

## 1. A regra que organiza tudo
**Dependências apontam para dentro.**

```
TODO : rescrever isso no pdf com assinatura dos documentos  eassinr com meu negocio? de engenhari


? preciso me justificar ate essa parte? (a empresa n tem nenhuma documentacao ainda ent acho que sim???) DDD talvez n dure para sempre  ent provavelmente???
presentation  →  application  →  domain  ←  infrastructure
(HTTP, DTOs)     (casos de uso)  (regras)    (Prisma, bcrypt, JWT)
```
- **domain**: entidades, value objects, regras e *portas né* (classes abstratas que dizem "eu preciso de X"). Não importa Nest, Prisma nem Express. Por isso os testes do domínio rodam sem MySQL(acho que preciso documentar isso mas n a frase toda).

- **application**: um caso de uso por classe (`execute`). Orquestra: carrega, chama o domínio, salva. Fala com o mundo só pelas portas.
- **infrastructure**: *adaptadores* que implementam as portas (`PrismaUserRepository`, `BcryptPasswordHasher`...).
- **presentation**: controllers e DTOs. Traduz HTTP ⇄ casos de uso. Não tem regra de negócio.
- O `*.module.ts` de cada módulo é onde a porta é ligada ao adaptador (`{ provide: UserRepository, useClass: PrismaUserRepository }`).

## 2. Mapa de pastas
```
src/
shared/              kernel compartilhado: erros, Clock, fuso horário, papéis, guardas JWT, filtro de exceções
modules/
identity/         Usuário, login, papéis, token do player
 media/            armazenamento de arquivos (porta MediaStorage → disco local) + entrega com HTTP Range
publications/     Publicação (imagem, vídeo, link, mensagem)
scheduling/       Calendário e agendamentos por data e janela de horário
programs/         Programações de TV e sequência de conteúdos publicados
player/           leitura pública de uma programação (playlist + mídia)
```

## 3. Conceitos de domínio (DDD)
| Conceito | Tipo | Por que existe |
|---|---|---|
| **User** | Entidade / aggregate root | tem identidade, papéis (≥1) e o hash do token do player |
| **Email**, **DisplayDuration**, **ExternalLink**, **TimeWindow**, **ScheduleDate** | Value Objects | sem identidade; sempre válidos depois de criados (parse, don't validate) |
| **Publication** | Aggregate root | um conteúdo (IMAGE, VIDEO, LINK ou MESSAGE) que nasce READY e pode voltar a DRAFT ao ser pausado; mensagem guarda título e texto e não tem duração própria |
| **ScheduleEntry** | Aggregate root | publicação X, programação P, data D e janela J de exibição |
| **Program** | Aggregate root | playlist nomeada que pode ser aberta por TVs |
| **ProgramPublication** | Associação | conteúdo publicado e sua posição na sequência da programação |
| **MediaFile** | Detalhe de infraestrutura | os bytes do arquivo; o domínio só conhece o `mediaFileId` |

O calendário define quais conteúdos de uma programação podem ser exibidos em
cada data e janela. A TV percorre, na ordem da programação, somente os conteúdos
com agendamento ativo no horário atual.

##  como  as coisas viraram regra (reescrever isso de modo formal depois )
| Sua decisão | Implementação |
|---|---|
| Token por programação | Cada programação gera seu próprio token (`POST /programs/{id}/player-link`). Só o **SHA-256** fica no banco. Player: `/player/{token}`. Revogar = gerar outro. Pausar a programação torna o link sem conteúdo. |
| Tipos de conteúdo | `IMAGE`, `VIDEO`, `LINK` e `MESSAGE`. Mensagem contém título e texto, não usa arquivo nem duração própria. |
| Link como achar melhor | Exibido em iframe no player; só `https`; sem usuário/senha na URL; duração obrigatória. Sites que proíbem iframe (X-Frame-Options) não funcionam — o backend não consegue detectar isso. |
| Arquivos em disco | Porta `MediaStorage` + `PrismaMediaStorage`. Os bytes ficam em `MEDIA_ROOT`; o MySQL guarda metadados e estados `PENDING/READY`. Entrega com `Range` em pedaços de ≤ 8 MB. Trocar por S3 exige outro adaptador. Arquivos já existentes no antigo `LONGBLOB` precisam ser migrados antes da remoção da coluna. |
| 300 MB (pq sim) | `MAX_MEDIA_BYTES`; cabe em `INT` (nunca `BigInt`). Tipo real verificado pelos primeiros bytes do arquivo (JPEG, PNG, WEBP, MP4). |
| Data + janela de horário | `date` + `startTime`/`endTime` (HH:mm). Sem horários = dia inteiro. Guardado como minutos desde 00:00 em colunas `INT`. Janela não atravessa a meia-noite. |
| Programação da TV | Agrupa conteúdos publicados em uma sequência ordenada, disponível por link próprio. |
| Calendário | Cada agendamento liga um conteúdo a uma programação e define data e janela em que esse conteúdo pode ser exibido. Criar pelo calendário inclui o conteúdo ao fim da programação, caso ainda não esteja nela. |
| ADMIN e EDITOR, usuário pode ser os dois | Tabela `user_roles` (N papéis por usuário). |
| Pode excluir agendamento | `DELETE /schedule/:id` sempre permitido. |

### Regras adicionais que adotei (tem que perguntar depois s ealguem se discorda de alguma)
- Só publicação **READY** pode ser adicionada a uma programação da TV.
- A TV só reproduz conteúdos que pertencem à programação escolhida e têm agendamento ativo no calendário.
- Vídeos e imagens seguem a duração de exibição configurada no conteúdo; links são exibidos em iframe. Mensagens ficam fixas na faixa inferior durante todo o agendamento, enquanto os demais conteúdos se alternam na área superior.
- Duração original do vídeo (`originalDurationSeconds`) vem do navegador no upload (o backend não decodifica vídeo).
- Papéis: **ADMIN** gerencia usuários; **EDITOR** e **ADMIN** gerenciam publicações, calendário e programações. Sempre existe pelo menos 1 admin ativo.
- Fuso: `America/Sao_Paulo`. A data/hora do negócio é calculada a partir de instantes UTC.

## 5. Segurança aplicada
- Todas as rotas exigem JWT, exceto as marcadas `@Public()` (login e player). A API aceita tokens locais do TVOT e tokens do OTHUB com assinatura, `APP_NAME` e UUID de usuário previamente vinculados.
- As permissões de uma sessão OTHUB são carregadas dos papéis locais do usuário TVOT associado; o papel declarado no token OTHUB não concede permissões no TVOT.
- Senhas com bcrypt; política mínima (8–72 caracteres, letras e números).
- Login com limite de 5 tentativas/min por IP; mensagem de erro única (não revela se o e-mail existe).
- Token do player: 256 bits aleatórios, só o hash é guardado, aparece uma única vez; token inválido/revogado → 404 genérico.
- DTOs com `whitelist` + `forbidNonWhitelisted`; SQL sempre parametrizado (Prisma e `$queryRaw` com template).
- Arquivos validados por assinatura; limite de 300 MB; nome do arquivo sanitizado.
- Erros inesperados: log interno com stack, resposta genérica ao cliente.
- `JWT_SECRET`, `OTHUB_JWT_SECRET_KEY`, `OTHUB_APP_NAME` e `DATABASE_URL` validados no start; `.env` fora do Git. A chave OTHUB é configurada separadamente da chave local do TVOT.

**Limitações conscientes (bom assunto de estudo dps):** o JWT carrega os papéis (mudança de papel só vale no próximo login/expiração, 1 h); o token do player aparece na URL (logs de proxy); upload em memória (300 MB por requisição consome RAM); armazenar arquivos grandes no MySQL pesa em backup/replicação.

## 6. Como ler o código (ordem sugerida para o inferno da doc)
1. `shared/domain/*` → erros, Clock, fuso.
2. `scheduling/domain/*` → o coração: `TimeWindow`, `ScheduleEntry`, `schedule-timeline.ts`.
3. `publications/domain/publication.entity.ts` e `media-rules.ts`.
4. `scheduling/application/use-cases/create-schedule-entry.use-case.ts` e o `.spec.ts` ao lado (caso de uso testado com fakes em memória).
5. `scheduling/infrastructure/prisma-schedule.repository.ts` (como a porta vira SQL).
6. `scheduling/scheduling.module.ts` (a ligação) e `presentation/schedule.controller.ts`.
7. `programs/*` e `player/*` → como a sequência de conteúdos chega à TV.

## 7. Como o player funciona
```
GET /player/{token}
  → valida o token da programação (hash) e programação ativa
  → consulta agendamentos ativos no fuso de São Paulo
  → carrega os conteúdos agendados na ordem da programação
  → mapeia para {title,type,url,seconds}
Resposta: { version, items:[{url,type,seconds,...}], pollSeconds:30 }
```
O front da TV: toca `items[i]` por `seconds`, passa ao próximo e volta ao 0 no fim; só recebe itens dentro da janela vigente. Fora de uma janela ativa, mostra a tela de espera. Vídeo: `<video src=url>` (a URL aceita Range); imagem: `<img>`; link: `<iframe>`.

## 8. Eficiência nas consultas
- O cálculo da próxima transição do player percorre os agendamentos uma vez (O(n)), sem criar listas temporárias nem ordenar limites de horário.
- O índice `schedule_entries(date, startMinute)` atende consultas de calendário por intervalo de datas e sua ordenação. Índices ocupam armazenamento e aumentam um pouco o custo de escrita; devem ser reavaliados com métricas reais de uso.

## 9. Evoluções naturais
Reordenação manual dos conteúdos, SSE para atualização instantânea, storage em S3, extração da duração do vídeo no servidor (ffprobe), testes e2e com Testcontainers, refresh tokens.
☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆☆ ★ ✮ ★ ☆
<!-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ -->