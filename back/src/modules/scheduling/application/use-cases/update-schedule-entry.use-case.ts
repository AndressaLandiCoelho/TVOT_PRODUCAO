// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso update schedule entry use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../../shared/domain/clock';
import { NotFoundError, ValidationError } from '../../../../shared/domain/errors';
import { toLocalMoment } from '../../../../shared/domain/local-time';
import { assertNoDuplicatePublication } from '../../domain/schedule-entry.entity';
import { ScheduleDate } from '../../domain/schedule-date.vo';
import { ScheduleRepository } from '../../domain/schedule.repository';
import { TimeWindow } from '../../domain/time-window.vo';
import { ProgramRepository } from '../../../programs/domain/program.repository';
import { ScheduleEntryView, toScheduleEntryView } from '../schedule-entry.view';

@Injectable()
export class UpdateScheduleEntryUseCase {
  // Inicializa a classe UpdateScheduleEntryUseCase e suas dependencias.
  constructor(
    private readonly schedule: ScheduleRepository,
    private readonly programs: ProgramRepository,
    private readonly clock: Clock,
  ) {}

  /** ☆ ★ ✮ Para voltar ao dia inteiro envie startTime "00:00" e endTime "24:00". ☆ ★ ✮ */
  async execute(input: {
    id: number;
    date?: string;
    startTime?: string;
    endTime?: string;
    turnSeconds?: number;
    programId?: number;
  }): Promise<ScheduleEntryView> {
    const entry = await this.schedule.findById(input.id);
    if (!entry) throw new NotFoundError('Programação não encontrada.');
    if (entry.programId === null && input.programId === undefined) {
      throw new ValidationError('Escolha uma programação para este agendamento.');
    }

    const today = toLocalMoment(this.clock.now()).date;
    if (entry.date.isBefore(today)) throw new ValidationError('Programações de datas passadas não podem ser alteradas.');

    const newDate = input.date !== undefined ? ScheduleDate.create(input.date) : undefined;
    if (newDate?.isBefore(today)) throw new ValidationError('Não é possível reprogramar para uma data passada.');
    const touchesWindow = input.startTime !== undefined || input.endTime !== undefined;
    const previous = {
      date: entry.date.value,
      startMinute: entry.window.startMinute,
      endMinute: entry.window.endMinute,
      turnSeconds: entry.turnSeconds,
      programId: entry.programId,
    };

    entry.reschedule({
      date: newDate,
      window: touchesWindow ? TimeWindow.fromTimes(input.startTime, input.endTime) : undefined,
      turnSeconds: input.turnSeconds,
      programId: input.programId,
    });
    const archivePrevious = previous.date !== entry.date.value ||
      previous.startMinute !== entry.window.startMinute ||
      previous.endMinute !== entry.window.endMinute ||
      previous.turnSeconds !== entry.turnSeconds ||
      previous.programId !== entry.programId;

    const sameDay = await this.schedule.list({
      from: entry.date.value,
      to: entry.date.value,
      programId: entry.programId ?? undefined,
    });
    assertNoDuplicatePublication(entry, sameDay);

    if (input.programId !== undefined) await this.programs.ensurePublication(input.programId, entry.publicationId);
    return toScheduleEntryView(await this.schedule.save(entry, { archivePrevious }));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
