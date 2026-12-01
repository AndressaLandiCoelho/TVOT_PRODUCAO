// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso delete schedule entry use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../../shared/domain/clock';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { toLocalMoment } from '../../../../shared/domain/local-time';
import { ScheduleRepository } from '../../domain/schedule.repository';

@Injectable()
export class DeleteScheduleEntryUseCase {
  // Inicializa a classe DeleteScheduleEntryUseCase e suas dependencias.
  constructor(
    private readonly schedule: ScheduleRepository,
    private readonly clock: Clock,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(id: number): Promise<void> {
    const entry = await this.schedule.findById(id);
    if (!entry) throw new NotFoundError('Programação não encontrada.');

    const now = toLocalMoment(this.clock.now());
    const endedToday = entry.date.value === now.date && entry.window.endMinute <= now.minuteOfDay;
    if (entry.date.isBefore(now.date) || endedToday) {
      throw new ConflictError('Não é possível excluir agendamentos do passado.');
    }

    await this.schedule.delete(id);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
