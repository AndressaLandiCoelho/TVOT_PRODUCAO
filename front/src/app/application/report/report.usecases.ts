// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os casos de uso de report, coordenando as operações da aplicação a partir dos contratos de domínio.
import { Injectable, inject } from '@angular/core';
import { ReportRepository } from '@domain/report/report.repository';
import { PublicationReportFilter } from '@domain/report/report.entity';

@Injectable({ providedIn: 'root' })
export class GetPublicationReportUseCase {
  private repository = inject(ReportRepository);
  // 𓆟 Executa o caso de uso que gera o relatório de participações das publicações. 𓆟
  execute(filter: PublicationReportFilter) { return this.repository.publicationParticipations(filter); }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
