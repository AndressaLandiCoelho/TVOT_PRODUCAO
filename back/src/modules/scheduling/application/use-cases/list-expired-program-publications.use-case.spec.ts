// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de list expired program publications use case.
import { Clock } from '../../../../shared/domain/clock';
import { ScheduleRepository } from '../../domain/schedule.repository';
import { ListExpiredProgramPublicationsUseCase } from './list-expired-program-publications.use-case';

describe('ListExpiredProgramPublicationsUseCase', () => {
  it('uses the business timezone to find completed publications without future schedules', async () => {
    const findExpired = jest.fn().mockResolvedValue({ items: [12], total: 1 });
    const schedule = { findCompletedPublicationIdsWithoutFutureSchedule: findExpired } as unknown as ScheduleRepository;
    const clock = { now: () => new Date('2026-11-15T17:30:00.000Z') } as Clock;
    const useCase = new ListExpiredProgramPublicationsUseCase(schedule, clock);

    await expect(useCase.execute(7)).resolves.toEqual({
      items: [12],
      page: 1,
      pageSize: 20,
      total: 1,
      totalPages: 1,
      paginationMode: 'offset',
      nextAfterId: null,
    });
    expect(findExpired).toHaveBeenCalledWith(7, '2026-11-15', 870, { page: 1, pageSize: 20 });
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
