// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso change publication status use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../../shared/domain/clock';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { toLocalMoment } from '../../../../shared/domain/local-time';
import { PublicationRepository } from '../../domain/publication.repository';
import { PublicationUsageChecker } from '../../domain/publication-usage-checker';
import { PublicationView, toPublicationView } from '../publication.view';

@Injectable()
export class ChangePublicationStatusUseCase {
  // Inicializa a classe ChangePublicationStatusUseCase e suas dependencias.
  constructor(
    private readonly publications: PublicationRepository,
    private readonly usage: PublicationUsageChecker,
    private readonly clock: Clock,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { id: number; target: 'READY' | 'DRAFT' }): Promise<PublicationView> {
    const publication = await this.publications.findById(input.id);
    if (!publication) throw new NotFoundError('Publicação não encontrada.');

    if (input.target === 'READY') {
      publication.publish();
    } else {
      const today = toLocalMoment(this.clock.now()).date;
      if (await this.usage.isScheduledFrom(input.id, today)) {
        throw new ConflictError('A publicação está programada. Remova as programações antes de voltar para rascunho.');
      }
      publication.backToDraft();
    }
    return toPublicationView(await this.publications.save(publication));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
