// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso update publication use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors';
import { PublicationRepository } from '../../domain/publication.repository';
import { PublicationView, toPublicationView } from '../publication.view';

@Injectable()
export class UpdatePublicationUseCase {
  // Inicializa a classe UpdatePublicationUseCase e suas dependencias.
  constructor(private readonly publications: PublicationRepository) {}

  /** ☆ ★ ✮ undefined = não mexe; displaySeconds null = (vídeo) volta a tocar inteiro. Trocar o arquivo = criar outra publicação. ☆ ★ ✮ */
  async execute(input: {
    id: number;
    title?: string;
    content?: string;
    displaySeconds?: number | null;
    linkUrl?: string;
  }): Promise<PublicationView> {
    const publication = await this.publications.findById(input.id);
    if (!publication) throw new NotFoundError('Publicação não encontrada.');
    publication.update(input);
    return toPublicationView(await this.publications.save(publication));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
