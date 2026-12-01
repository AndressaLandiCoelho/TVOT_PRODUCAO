// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso list schedule use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError, ValidationError } from '../../../../shared/domain/errors';
import { normalizePagination, PaginatedView, PaginationInput, toPaginatedView } from '../../../../shared/application/pagination';
import { MILLISECONDS_PER_DAY } from '../../../../shared/domain/time-units';
import { PublicationRepository } from '../../../publications/domain/publication.repository';
import { ScheduleDate } from '../../domain/schedule-date.vo';
import { ScheduleRepository } from '../../domain/schedule.repository';
import { ScheduleListEntryView, toScheduleListEntryView } from '../schedule-entry.view';

const MAX_SCHEDULE_RANGE_DAYS = 62;

@Injectable()
export class ListScheduleUseCase {
  // Inicializa a classe ListScheduleUseCase e suas dependencias.
  constructor(
    private readonly schedule: ScheduleRepository,
    private readonly publications: PublicationRepository,
  ) {}

  /** ☆ ★ ✮ Use `date` para um dia, ou `from`/`to` para um intervalo (calendário do mês). ☆ ★ ✮ */
  async execute(
    input: { date?: string; from?: string; to?: string; programId?: number } & PaginationInput = {},
  ): Promise<PaginatedView<ScheduleListEntryView>> {
    const pagination = normalizePagination(input);
    const fromRaw = input.from ?? input.date;
    if (!fromRaw) throw new ValidationError('Informe "date" ou "from"/"to".');
    const from = ScheduleDate.create(fromRaw).value;
    const to = ScheduleDate.create(input.to ?? input.date ?? from).value;

    const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MILLISECONDS_PER_DAY;
    if (days < 0) throw new ValidationError('"to" deve ser igual ou posterior a "from".');
    if (days > MAX_SCHEDULE_RANGE_DAYS) throw new ValidationError(`O intervalo máximo é de ${MAX_SCHEDULE_RANGE_DAYS} dias.`);

    const result = await this.schedule.listPage({ from, to, programId: input.programId }, pagination);
    const publicationIds = result.items.map((entry) => entry.publicationId);
    const publications = await this.publications.findByIds(publicationIds);
    const titles = new Map(publications.map((publication) => [publication.id, publication.title]));
    const items = result.items.map((entry) => {
      const title = titles.get(entry.publicationId);
      if (title === undefined) throw new NotFoundError('Publicação associada ao agendamento não encontrada.');
      return toScheduleListEntryView(entry, title);
    });
    return toPaginatedView(items, result.total, pagination);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
