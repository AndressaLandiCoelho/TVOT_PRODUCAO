// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de report repository.
import { PublicationStatus } from '../../publications/domain/publication-type';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';

export interface PublicationParticipation {
  id: number;
  publicationId: number;
  title: string;
  type: string;
  status: PublicationStatus;
  authorName: string;
  authorEmail: string;
  createdAt: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  participationStatus: 'Ativa' | 'Encerrada';
}

export interface PublicationReportFilter {
  from: string;
  to: string;
  query?: string;
  authorId?: number;
  status?: PublicationStatus;
}

export abstract class ReportRepository {
  // Implementa a operacao publication Participations da classe ReportRepository.
  abstract publicationParticipations(
    filter: PublicationReportFilter,
    pagination: Pagination,
  ): Promise<PaginatedItems<PublicationParticipation>>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
