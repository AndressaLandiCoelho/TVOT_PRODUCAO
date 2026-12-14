// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa o repositorio de agendamentos baseado em Prisma.

import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { PrismaScheduleRepository } from './prisma-schedule.repository';

describe('PrismaScheduleRepository', () => {
  it('includes archived completed entries when finding publications without future schedules', async () => {
    const queryRaw = jest.fn()
      .mockResolvedValueOnce([{ publicationId: 12 }])
      .mockResolvedValueOnce([{ total: BigInt(1) }]);
    const prisma = {
      $queryRaw: queryRaw,
      $transaction: (queries: Promise<unknown>[]) => Promise.all(queries),
    } as unknown as PrismaService;
    const repository = new PrismaScheduleRepository(prisma);

    await expect(repository.findCompletedPublicationIdsWithoutFutureSchedule(
      7,
      '2026-11-15',
      870,
      { page: 1, pageSize: 20 },
    )).resolves.toEqual({ items: [12], total: 1 });

    const queries = (queryRaw.mock.calls as [Prisma.Sql][]).map(([query]) => query.sql);
    expect(queries).toHaveLength(2);
    for (const query of queries) {
      expect(query).toContain('schedule_entry_history');
      expect(query).toContain('UNION ALL');
    }
  });
});

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
