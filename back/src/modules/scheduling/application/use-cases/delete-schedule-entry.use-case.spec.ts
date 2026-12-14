// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa a remocao de uma entrada de agendamento.

import { Clock } from '../../../../shared/domain/clock';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { ScheduleDate } from '../../domain/schedule-date.vo';
import { ScheduleEntry } from '../../domain/schedule-entry.entity';
import { ScheduleRepository } from '../../domain/schedule.repository';
import { TimeWindow } from '../../domain/time-window.vo';
import { DeleteScheduleEntryUseCase } from './delete-schedule-entry.use-case';

class FixedClock extends Clock {
  constructor(private readonly instant: Date) {
    super();
  }

  now() {
    return this.instant;
  }
}

function entry(date: string, startMinute = 600, endMinute = 660): ScheduleEntry {
  return ScheduleEntry.restore({
    id: 31,
    publicationId: 12,
    programId: 8,
    date: ScheduleDate.create(date),
    window: TimeWindow.create(startMinute, endMinute),
    turnSeconds: 30,
    createdById: 1,
  });
}

describe('DeleteScheduleEntryUseCase', () => {
  it('bloqueia agendamento de uma data passada', async () => {
    const schedule = {
      findById: jest.fn().mockResolvedValue(entry('2026-11-14')),
      delete: jest.fn(),
    } as unknown as ScheduleRepository;
    const useCase = new DeleteScheduleEntryUseCase(
      schedule,
      new FixedClock(new Date('2026-11-15T12:00:00Z')),
    );

    await expect(useCase.execute(31)).rejects.toThrow(ConflictError);
    expect(schedule.delete).not.toHaveBeenCalled();
  });

  it('bloqueia agendamento que já terminou hoje', async () => {
    const schedule = {
      findById: jest.fn().mockResolvedValue(entry('2026-11-15', 600, 660)),
      delete: jest.fn(),
    } as unknown as ScheduleRepository;
    const useCase = new DeleteScheduleEntryUseCase(
      schedule,
      new FixedClock(new Date('2026-11-15T14:00:00Z')),
    );

    await expect(useCase.execute(31)).rejects.toThrow(ConflictError);
    expect(schedule.delete).not.toHaveBeenCalled();
  });

  it('permite excluir agendamento futuro ou ainda não iniciado', async () => {
    const schedule = {
      findById: jest.fn().mockResolvedValue(entry('2026-11-16')),
      delete: jest.fn(),
    } as unknown as ScheduleRepository;
    const useCase = new DeleteScheduleEntryUseCase(
      schedule,
      new FixedClock(new Date('2026-11-15T12:00:00Z')),
    );

    await useCase.execute(31);
    expect(schedule.delete).toHaveBeenCalledWith(31);
  });

  it('retorna não encontrado sem tentar excluir', async () => {
    const schedule = {
      findById: jest.fn().mockResolvedValue(null),
      delete: jest.fn(),
    } as unknown as ScheduleRepository;
    const useCase = new DeleteScheduleEntryUseCase(
      schedule,
      new FixedClock(new Date('2026-11-15T12:00:00Z')),
    );

    await expect(useCase.execute(99)).rejects.toThrow(NotFoundError);
    expect(schedule.delete).not.toHaveBeenCalled();
  });
});

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
