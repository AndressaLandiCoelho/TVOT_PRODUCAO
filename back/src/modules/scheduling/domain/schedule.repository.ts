// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de schedule repository.
import { ScheduleEntry } from './schedule-entry.entity';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';

export interface ScheduleFilter {
  /** ☆ ★ ✮ YYYY-MM-DD, inclusivo ☆ ★ ✮ */
  from: string;
  /** ☆ ★ ✮ YYYY-MM-DD, inclusivo ☆ ★ ✮ */
  to: string;
  programId?: number;
}

export abstract class ScheduleRepository {
  /** Persiste após verificar, na mesma transação, conflitos da publicação no programa e na data. */
  abstract save(entry: ScheduleEntry, options?: { archivePrevious?: boolean }): Promise<ScheduleEntry>;
  // Busca e retorna find By Id para uso pela aplicacao.
  abstract findById(id: number): Promise<ScheduleEntry | null>;
  // Lista ou organiza list para uso pela aplicacao.
  abstract list(filter: ScheduleFilter): Promise<ScheduleEntry[]>;
  // Busca e retorna find Player Snapshot para uso pela aplicacao.
  abstract findPlayerSnapshot(
    programId: number,
    date: string,
    minuteOfDay: number,
  ): Promise<{ activePublicationIds: number[]; turnSecondsByPublicationId: Map<number, number>; nextBoundaryMinute: number | null }>;
  // Lista ou organiza list Page para uso pela aplicacao.
  abstract listPage(filter: ScheduleFilter, pagination: Pagination): Promise<PaginatedItems<ScheduleEntry>>;
  // Busca e retorna find Completed Publication Ids Without Future Schedule para uso pela aplicacao.
  abstract findCompletedPublicationIdsWithoutFutureSchedule(
    programId: number,
    date: string,
    minuteOfDay: number,
    pagination: Pagination,
  ): Promise<PaginatedItems<number>>;
  // Remove delete de acordo com as regras da aplicacao.
  abstract delete(id: number): Promise<void>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
