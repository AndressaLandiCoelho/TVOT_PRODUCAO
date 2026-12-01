// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso get schedule calendar use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors';
import { normalizePagination, PaginationInput, toPaginatedView } from '../../../../shared/application/pagination';
import { formatHHmm } from '../../../../shared/domain/time-format';
import { ScheduleDate } from '../../domain/schedule-date.vo';
import { ScheduleRepository } from '../../domain/schedule.repository';
import { ProgramRepository } from '../../../programs/domain/program.repository';
import { resolveScheduledDisplay } from '../../domain/scheduled-display';
import { ScheduleCalendarView } from '../schedule-calendar.view';

@Injectable()
export class GetScheduleCalendarUseCase {
  // Inicializa a classe GetScheduleCalendarUseCase e suas dependencias.
  constructor(
    private readonly schedule: ScheduleRepository,
    private readonly programs: ProgramRepository,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { date: string; programId: number } & PaginationInput): Promise<ScheduleCalendarView> {
    const pagination = normalizePagination(input);
    const date = ScheduleDate.create(input.date).value;
    const [program, entries] = await Promise.all([
      this.programs.findById(input.programId),
      this.schedule.listPage({ from: date, to: date, programId: input.programId }, pagination),
    ]);

    if (!program) throw new NotFoundError('Programação não encontrada.');

    const publications = new Map(program.entries.map((entry) => [entry.publicationId, entry]));
    const page = toPaginatedView(entries.items.map((entry) => {
      const publication = publications.get(entry.publicationId);
      return {
        id: entry.id as number,
        title: publication?.publicationTitle ?? null,
        startMinute: entry.window.startMinute,
        endMinute: entry.window.endMinute,
        startTime: formatHHmm(entry.window.startMinute),
        endTime: formatHHmm(entry.window.endMinute),
        publication: publication
          ? {
              id: publication.publicationId,
              position: publication.position,
              title: publication.publicationTitle,
              content: publication.publicationContent,
              type: publication.publicationType,
              status: publication.publicationStatus,
              display: resolveScheduledDisplay({
                publicationType: publication.publicationType,
                turnSeconds: entry.turnSeconds,
                displaySeconds: publication.displaySeconds,
                originalDurationSeconds: publication.originalDurationSeconds,
              }),
              mediaUrl: publication.mediaFileId === null ? null : (() => {
                const base = process.env.PUBLIC_API_BASE_URL?.replace(/\/$/, '');
                const path = `/media/${publication.mediaFileId}`;
                return base ? `${base}${path}` : path;
              })(),
              linkUrl: publication.linkUrl,
            }
          : null,
      };
    }), entries.total, pagination);
    return {
      date,
      programId: program.id,
      programName: program.name,
      entries: page.items,
      page: page.page,
      pageSize: page.pageSize,
      total: page.total,
      totalPages: page.totalPages,
    };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
