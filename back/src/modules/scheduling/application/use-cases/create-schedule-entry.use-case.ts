// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso create schedule entry use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../../shared/domain/clock';
import { ConflictError, NotFoundError, ValidationError } from '../../../../shared/domain/errors';
import { toLocalMoment } from '../../../../shared/domain/local-time';
import { PublicationCatalog } from '../../domain/catalogs';
import { assertNoDuplicatePublication, ScheduleEntry } from '../../domain/schedule-entry.entity';
import { ScheduleDate } from '../../domain/schedule-date.vo';
import { ScheduleRepository } from '../../domain/schedule.repository';
import { TimeWindow } from '../../domain/time-window.vo';
import { ProgramRepository } from '../../../programs/domain/program.repository';
import { ScheduleEntryView, toScheduleEntryView } from '../schedule-entry.view';

export interface CreateScheduleEntryInput {
  publicationId: number;
  programId: number;
  date: string;
  startTime?: string;
  endTime?: string;
  /** ☆ ★ ✮ Se omitido, usa a duração natural da publicação. ☆ ★ ✮ */
  turnSeconds?: number;
  createdById: number;
}

@Injectable()
export class CreateScheduleEntryUseCase {
  // Inicializa a classe CreateScheduleEntryUseCase e suas dependencias.
  constructor(
    private readonly schedule: ScheduleRepository,
    private readonly publications: PublicationCatalog,
    private readonly programs: ProgramRepository,
    private readonly clock: Clock,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: CreateScheduleEntryInput): Promise<ScheduleEntryView> {
    const date = ScheduleDate.create(input.date);
    const today = toLocalMoment(this.clock.now()).date;
    if (date.isBefore(today)) throw new ValidationError('Não é possível programar para uma data passada.');
    const window = TimeWindow.fromTimes(input.startTime, input.endTime);

    const publication = await this.publications.findSummary(input.publicationId);
    if (!publication) throw new NotFoundError('Publicação não encontrada.');
    if (!publication.ready) throw new ConflictError('Só publicações prontas (READY) podem ser programadas. Publique o rascunho antes.');
    const entry = ScheduleEntry.create({
      publicationId: publication.id,
      programId: input.programId,
      date,
      window,
      turnSeconds: input.turnSeconds ?? publication.defaultSeconds ?? 10,
      createdById: input.createdById,
    });

    const sameDay = await this.schedule.list({
      from: date.value,
      to: date.value,
      programId: entry.programId ?? undefined,
    });
    assertNoDuplicatePublication(entry, sameDay);

    await this.programs.ensurePublication(input.programId, publication.id);
    return toScheduleEntryView(await this.schedule.save(entry));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
