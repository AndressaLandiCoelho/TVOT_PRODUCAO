// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de publication repository.
import { Publication } from './publication.entity';
import { PublicationStatus, PublicationType } from './publication-type';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';

export interface PublicationCatalogItem {
  publication: Publication;
  createdByName: string;
  programNames: string[];
  createdAt: string;
}

export abstract class PublicationRepository {
  // Persiste save no armazenamento apropriado.
  abstract save(publication: Publication): Promise<Publication>;
  // Busca e retorna find By Id para uso pela aplicacao.
  abstract findById(id: number): Promise<Publication | null>;
  // Busca e retorna find By Ids para uso pela aplicacao.
  abstract findByIds(ids: number[]): Promise<Publication[]>;
  // Busca e retorna find By Media File Id para uso pela aplicacao.
  abstract findByMediaFileId(mediaFileId: number): Promise<Publication | null>;
  // Lista ou organiza list para uso pela aplicacao.
  abstract list(filter: { status?: PublicationStatus; type?: PublicationType }): Promise<Publication[]>;
  // Lista ou organiza list Catalog para uso pela aplicacao.
  abstract listCatalog(
    filter: { status?: PublicationStatus; type?: PublicationType },
    pagination: Pagination,
  ): Promise<PaginatedItems<PublicationCatalogItem>>;
  // Remove delete de acordo com as regras da aplicacao.
  abstract delete(id: number): Promise<void>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
