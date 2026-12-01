// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso get publication report use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { normalizePagination, PaginatedView, PaginationInput, toPaginatedView } from '../../../shared/application/pagination';
import { PublicationParticipation, PublicationReportFilter, ReportRepository } from '../domain/report.repository';

@Injectable()
export class GetPublicationReportUseCase {
  // Inicializa a classe GetPublicationReportUseCase e suas dependencias.
  constructor(private readonly reports: ReportRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(
    filter: PublicationReportFilter & PaginationInput,
  ): Promise<PaginatedView<PublicationParticipation>> {
    const pagination = normalizePagination(filter);
    const result = await this.reports.publicationParticipations(filter, pagination);
    return toPaginatedView(result.items, result.total, pagination);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
