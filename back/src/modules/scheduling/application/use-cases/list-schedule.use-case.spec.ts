// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de list schedule use case.
import { PublicationRepository } from '../../../publications/domain/publication.repository';
import { Publication } from '../../../publications/domain/publication.entity';
import { ScheduleDate } from '../../domain/schedule-date.vo';
import { ScheduleEntry } from '../../domain/schedule-entry.entity';
import { ScheduleRepository } from '../../domain/schedule.repository';
import { TimeWindow } from '../../domain/time-window.vo';
import { ListScheduleUseCase } from './list-schedule.use-case';

describe('ListScheduleUseCase', () => {
  it('returns normalized, ordered schedule fields in the paginated view', async () => {
    const entry = ScheduleEntry.restore({
      id: 31,
      publicationId: 12,
      programId: 8,
      date: ScheduleDate.create('2026-11-23'),
      window: TimeWindow.create(840, 900),
      turnSeconds: 30,
      createdById: 1,
    });
    const schedule = {
      listPage: jest.fn().mockResolvedValue({ items: [entry], total: 1 }),
    } as unknown as ScheduleRepository;
    const publications = {
      findByIds: jest.fn().mockResolvedValue([{ id: 12, title: 'Promoção' } as Publication]),
    } as unknown as PublicationRepository;
    const useCase = new ListScheduleUseCase(schedule, publications);

    await expect(useCase.execute({ date: '2026-11-23', programId: 8 })).resolves.toEqual({
      items: [{
        id: 31,
        publicationId: 12,
        programId: 8,
        date: '2026-11-23',
        startTime: '14:00',
        endTime: '15:00',
        turnSeconds: 30,
        startMinute: 840,
        endMinute: 900,
        title: 'Promoção',
      }],
      page: 1,
      pageSize: 20,
      total: 1,
      totalPages: 1,
      paginationMode: 'offset',
      nextAfterId: null,
    });
    expect(schedule.listPage).toHaveBeenCalledWith(
      { from: '2026-11-23', to: '2026-11-23', programId: 8 },
      { page: 1, pageSize: 20 },
    );
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
