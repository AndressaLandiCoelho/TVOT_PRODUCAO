// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso list publications use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { normalizePagination, PaginatedView, PaginationInput, toPaginatedView } from '../../../../shared/application/pagination';
import { PublicationRepository } from '../../domain/publication.repository';
import { PublicationStatus, PublicationType } from '../../domain/publication-type';
import { PublicationCatalogView, toPublicationView } from '../publication.view';

@Injectable()
export class ListPublicationsUseCase {
  // Inicializa a classe ListPublicationsUseCase e suas dependencias.
  constructor(private readonly publications: PublicationRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(
    filter: { status?: PublicationStatus; type?: PublicationType } & PaginationInput = {},
  ): Promise<PaginatedView<PublicationCatalogView>> {
    const pagination = normalizePagination(filter);
    const result = await this.publications.listCatalog(
      { status: filter.status, type: filter.type },
      pagination,
    );
    const items = result.items.map(({ publication, createdByName, programNames, createdAt }) => ({
      ...toPublicationView(publication),
      createdByName,
      programNames,
      createdAt,
    }));
    const lastItem = result.items.at(-1);
    return toPaginatedView(
      items,
      result.total,
      pagination,
      pagination.afterId === undefined ? null : (lastItem?.publication.id ?? null),
    );
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
