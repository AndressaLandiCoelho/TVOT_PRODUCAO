// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso list expired program publications use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { normalizePagination, PaginatedView, PaginationInput, toPaginatedView } from '../../../../shared/application/pagination';
import { Clock } from '../../../../shared/domain/clock';
import { toLocalMoment } from '../../../../shared/domain/local-time';
import { ScheduleRepository } from '../../domain/schedule.repository';

@Injectable()
export class ListExpiredProgramPublicationsUseCase {
  // Inicializa a classe ListExpiredProgramPublicationsUseCase e suas dependencias.
  constructor(private readonly schedule: ScheduleRepository, private readonly clock: Clock) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(programId: number, input: PaginationInput = {}): Promise<PaginatedView<number>> {
    const pagination = normalizePagination(input);
    const now = toLocalMoment(this.clock.now());
    const result = await this.schedule.findCompletedPublicationIdsWithoutFutureSchedule(
      programId,
      now.date,
      now.minuteOfDay,
      pagination,
    );
    return toPaginatedView(result.items, result.total, pagination);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
