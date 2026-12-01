// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso purge expired publications use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../../shared/domain/clock';
import { toLocalMoment } from '../../../../shared/domain/local-time';
import { toUtcDate } from '../../../../shared/infrastructure/date-utils';
import { PublicationPruningPort } from '../publication-pruning.port';

const RETENTION_MONTHS = 6;

@Injectable()
export class PurgeExpiredPublicationsUseCase {
  // Inicializa a classe PurgeExpiredPublicationsUseCase e suas dependencias.
  constructor(
    private readonly pruning: PublicationPruningPort,
    private readonly clock: Clock,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  execute(): Promise<number> {
    const now = this.clock.now();
    return this.pruning.deleteExpiredBefore(
      subtractCalendarMonths(now, RETENTION_MONTHS),
      toUtcDate(toLocalMoment(now).date),
    );
  }
}

// Implementa a operacao subtract Calendar Months.
function subtractCalendarMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const originalDay = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() - months);
  const lastDayOfMonth = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(originalDay, lastDayOfMonth));
  return result;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
