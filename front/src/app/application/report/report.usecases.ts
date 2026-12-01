// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa os casos de uso de report, coordenando as operações da aplicação a partir dos contratos de domínio. 𓆟
import { Injectable, inject } from '@angular/core';
import { ReportRepository } from '@domain/report/report.repository';
import { PublicationReportFilter } from '@domain/report/report.entity';

@Injectable({ providedIn: 'root' })
export class GetPublicationReportUseCase {
  private repository = inject(ReportRepository);
  // 𓆟 Executa o caso de uso que gera o relatório de participações das publicações. 𓆟
  execute(filter: PublicationReportFilter) { return this.repository.publicationParticipations(filter); }
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
