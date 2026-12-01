// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso delete publication use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../../shared/domain/clock';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { toLocalMoment } from '../../../../shared/domain/local-time';
import { MediaStorage } from '../../../media/domain/media-storage';
import { PublicationRepository } from '../../domain/publication.repository';
import { PublicationUsageChecker } from '../../domain/publication-usage-checker';

@Injectable()
export class DeletePublicationUseCase {
  // Inicializa a classe DeletePublicationUseCase e suas dependencias.
  constructor(
    private readonly publications: PublicationRepository,
    private readonly usage: PublicationUsageChecker,
    private readonly storage: MediaStorage,
    private readonly clock: Clock,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(id: number): Promise<void> {
    const publication = await this.publications.findById(id);
    if (!publication) throw new NotFoundError('Publicação não encontrada.');

    const today = toLocalMoment(this.clock.now()).date;
    if (await this.usage.isScheduledFrom(id, today)) {
      throw new ConflictError('A publicação está programada para hoje ou para o futuro. Exclua as programações primeiro.');
    }
    await this.publications.delete(id);
    if (publication.mediaFileId !== null) {
      await this.storage.delete(publication.mediaFileId).catch(() => undefined);
    }
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
