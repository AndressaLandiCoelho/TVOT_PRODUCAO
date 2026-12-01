// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso authorize player media use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/domain/clock';
import { NotFoundError } from '../../../shared/domain/errors';
import { toLocalMoment } from '../../../shared/domain/local-time';
import { ScheduleRepository } from '../../scheduling/domain/schedule.repository';
import { PlayerAccess } from './player-access';
import { ProgramRepository } from '../../programs/domain/program.repository';

/** ☆ ★ ✮ A TV só pode baixar mídia de publicações prontas (READY) e com token válido. ☆ ★ ✮ */
@Injectable()
export class AuthorizePlayerMediaUseCase {
  // Inicializa a classe AuthorizePlayerMediaUseCase e suas dependencias.
  constructor(
    private readonly access: PlayerAccess,
    private readonly programs: ProgramRepository,
    private readonly schedule: ScheduleRepository,
    private readonly clock: Clock,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { token?: string; programId?: number; mediaId: number }): Promise<void> {
    const program = input.programId !== undefined
      ? await this.programs.findById(input.programId)
      : await this.access.assertValid(input.token as string);
    if (!program || !program.active) throw new NotFoundError('Mídia não encontrada.');
    const now = toLocalMoment(this.clock.now());
    const snapshot = await this.schedule.findPlayerSnapshot(program.id, now.date, now.minuteOfDay);
    const activePublicationIds = new Set(snapshot.activePublicationIds);
    if (!program.entries.some(entry =>
      entry.publicationStatus === 'READY' &&
      entry.mediaFileId === input.mediaId &&
      activePublicationIds.has(entry.publicationId),
    )) {
      throw new NotFoundError('Mídia não encontrada.');
    }
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
