// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de create schedule entry use case.
import { Clock } from '../../../../shared/domain/clock';
import { ConflictError, NotFoundError, ValidationError } from '../../../../shared/domain/errors';
import { PublicationCatalog, PublicationSummary } from '../../domain/catalogs';
import { ScheduleEntry } from '../../domain/schedule-entry.entity';
import { ScheduleFilter, ScheduleRepository } from '../../domain/schedule.repository';
import { PaginatedItems, Pagination } from '../../../../shared/domain/pagination';
import { CreateScheduleEntryUseCase } from './create-schedule-entry.use-case';

class InMemorySchedule extends ScheduleRepository {
  items: ScheduleEntry[] = [];
  private seq = 0;
  // Persiste save no armazenamento apropriado.
  async save(entry: ScheduleEntry) {
    const saved = ScheduleEntry.restore({
      id: ++this.seq, publicationId: entry.publicationId, date: entry.date,
      programId: entry.programId,
      window: entry.window, turnSeconds: entry.turnSeconds, createdById: entry.createdById,
    });
    this.items.push(saved);
    return saved;
  }
  // Busca e retorna find By Id para uso pela aplicacao.
  async findById(id: number) { return this.items.find(item => item.id === id) ?? null; }
  // Lista ou organiza list para uso pela aplicacao.
  async list(filter: ScheduleFilter) {
    return this.items.filter(item => item.date.value >= filter.from && item.date.value <= filter.to);
  }
  // Busca e retorna find Player Snapshot para uso pela aplicacao.
  async findPlayerSnapshot(programId: number, date: string, minuteOfDay: number) {
    const entries = this.items.filter(item => item.programId === programId && item.isActiveAt(date, minuteOfDay));
    const turns = new Map(entries.map(entry => [entry.publicationId, entry.turnSeconds]));
    let nextBoundaryMinute: number | null = null;
    for (const entry of this.items.filter(item => item.programId === programId && item.date.value === date)) {
      if (entry.window.startMinute > minuteOfDay && (nextBoundaryMinute === null || entry.window.startMinute < nextBoundaryMinute)) nextBoundaryMinute = entry.window.startMinute;
      if (entry.window.endMinute > minuteOfDay && (nextBoundaryMinute === null || entry.window.endMinute < nextBoundaryMinute)) nextBoundaryMinute = entry.window.endMinute;
    }
    return { activePublicationIds: [...new Set(entries.map(entry => entry.publicationId))], turnSecondsByPublicationId: turns, nextBoundaryMinute };
  }
  // Lista ou organiza list Page para uso pela aplicacao.
  async listPage(filter: ScheduleFilter, pagination: Pagination): Promise<PaginatedItems<ScheduleEntry>> {
    const items = await this.list(filter);
    const offset = (pagination.page - 1) * pagination.pageSize;
    return { items: items.slice(offset, offset + pagination.pageSize), total: items.length };
  }
  // Busca e retorna find Completed Publication Ids Without Future Schedule para uso pela aplicacao.
  async findCompletedPublicationIdsWithoutFutureSchedule(): Promise<PaginatedItems<number>> {
    return { items: [], total: 0 };
  }
  // Remove delete de acordo com as regras da aplicacao.
  async delete(id: number) { this.items = this.items.filter(item => item.id !== id); }
}

class FixedClock extends Clock {
  // Implementa a operacao now da classe FixedClock.
  now() { return new Date('2026-10-26T15:00:00Z'); }
}

describe('CreateScheduleEntryUseCase', () => {
  const publications: Record<number, PublicationSummary> = {
    1: { id: 1, ready: true, defaultSeconds: 10 },
    2: { id: 2, ready: true, defaultSeconds: 5 },
    3: { id: 3, ready: false, defaultSeconds: 5 },
    4: { id: 4, ready: true, defaultSeconds: null },
  };
  let repo: InMemorySchedule;
  let useCase: CreateScheduleEntryUseCase;
  let ensurePublication: jest.Mock;

  beforeEach(() => {
    repo = new InMemorySchedule();
    const pubs = { findSummary: async (id: number) => publications[id] ?? null } as PublicationCatalog;
    ensurePublication = jest.fn().mockResolvedValue(undefined);
    const programs = { ensurePublication };
    useCase = new CreateScheduleEntryUseCase(repo, pubs, programs as never, new FixedClock());
  });

  const base = { date: '2026-10-27', programId: 3, createdById: 1 };

  it('permite criar conteúdos diferentes simultaneamente na mesma janela', async () => {
    const [a, b] = await Promise.all([
      useCase.execute({ ...base, publicationId: 1, turnSeconds: 10, startTime: '14:00', endTime: '15:00' }),
      useCase.execute({ ...base, publicationId: 2, startTime: '14:00', endTime: '15:00' }),
    ]);
    expect(a.turnSeconds).toBe(10);
    expect(b.turnSeconds).toBe(5);
    expect(repo.items).toHaveLength(2);
  });

  it('agenda uma mensagem sem exigir duração de exibição própria', async () => {
    const message = await useCase.execute({ ...base, publicationId: 4 });
    expect(message.turnSeconds).toBe(10);
  });

  it('bloqueia a mesma publicação em janelas sobrepostas', async () => {
    await useCase.execute({ ...base, publicationId: 1, startTime: '08:00', endTime: '10:00' });
    await expect(useCase.execute({ ...base, publicationId: 1, startTime: '09:00', endTime: '11:00' })).rejects.toThrow(ConflictError);
    expect(ensurePublication).toHaveBeenCalledTimes(1);
  });

  it('bloqueia data passada, rascunhos e publicações inexistentes', async () => {
    await expect(useCase.execute({ ...base, publicationId: 1, date: '2026-10-25' })).rejects.toThrow(ValidationError);
    await expect(useCase.execute({ ...base, publicationId: 3 })).rejects.toThrow(ConflictError);
    await expect(useCase.execute({ ...base, publicationId: 99 })).rejects.toThrow(NotFoundError);
  });

  it('aceita programar para hoje', async () => {
    await expect(useCase.execute({ ...base, publicationId: 1, date: '2026-10-26' })).resolves.toBeDefined();
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
