// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso get publication use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors';
import { PublicationRepository } from '../../domain/publication.repository';
import { PublicationView, toPublicationView } from '../publication.view';

@Injectable()
export class GetPublicationUseCase {
  // Inicializa a classe GetPublicationUseCase e suas dependencias.
  constructor(private readonly publications: PublicationRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(id: number): Promise<PublicationView> {
    const publication = await this.publications.findById(id);
    if (!publication) throw new NotFoundError('Publicação não encontrada.');
    return toPublicationView(publication);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
