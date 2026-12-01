// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de get schedule calendar use case.
import { NotFoundError } from '../../../../shared/domain/errors';
import { ProgramView } from '../../../programs/application/program.view';
import { ProgramRepository } from '../../../programs/domain/program.repository';
import { ScheduleDate } from '../../domain/schedule-date.vo';
import { ScheduleEntry } from '../../domain/schedule-entry.entity';
import { ScheduleRepository } from '../../domain/schedule.repository';
import { TimeWindow } from '../../domain/time-window.vo';
import { GetScheduleCalendarUseCase } from './get-schedule-calendar.use-case';

const program: ProgramView = {
  id: 8,
  name: 'Comunicados',
  active: true,
  createdById: 1,
  entries: [{
    id: 24,
    position: 0,
    publicationId: 12,
    publicationTitle: 'Promoção',
    publicationContent: null,
    publicationType: 'VIDEO',
    publicationStatus: 'READY',
    displaySeconds: 30,
    originalDurationSeconds: 120,
    mediaFileId: 44,
    linkUrl: null,
  }],
};

const entry = ScheduleEntry.restore({
  id: 31,
  publicationId: 12,
  programId: 8,
  date: ScheduleDate.create('2026-11-23'),
  window: TimeWindow.create(840, 900),
  turnSeconds: 30,
  createdById: 1,
});

describe('GetScheduleCalendarUseCase', () => {
  it('returns a day and program calendar enriched with publication details', async () => {
    const schedule = { listPage: jest.fn().mockResolvedValue({ items: [entry], total: 1 }) } as unknown as ScheduleRepository;
    const programs = { findById: jest.fn().mockResolvedValue(program) } as unknown as ProgramRepository;
    const useCase = new GetScheduleCalendarUseCase(schedule, programs);

    await expect(useCase.execute({ date: '2026-11-23', programId: 8 })).resolves.toEqual({
      date: '2026-11-23',
      programId: 8,
      programName: 'Comunicados',
      entries: [{
        id: 31,
        title: 'Promoção',
        startMinute: 840,
        endMinute: 900,
        startTime: '14:00',
        endTime: '15:00',
        publication: {
          id: 12,
          position: 0,
          title: 'Promoção',
          content: null,
          type: 'VIDEO',
          status: 'READY',
          display: { seconds: 30, naturalSeconds: 120 },
          mediaUrl: '/media/44',
          linkUrl: null,
        },
      }],
      page: 1,
      pageSize: 20,
      total: 1,
      totalPages: 1,
    });
    expect(schedule.listPage).toHaveBeenCalledWith(
      { from: '2026-11-23', to: '2026-11-23', programId: 8 },
      { page: 1, pageSize: 20 },
    );
  });

  it('returns not found when the requested program does not exist', async () => {
    const schedule = { listPage: jest.fn().mockResolvedValue({ items: [], total: 0 }) } as unknown as ScheduleRepository;
    const programs = { findById: jest.fn().mockResolvedValue(null) } as unknown as ProgramRepository;
    const useCase = new GetScheduleCalendarUseCase(schedule, programs);

    await expect(useCase.execute({ date: '2026-11-23', programId: 99 })).rejects.toBeInstanceOf(NotFoundError);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
