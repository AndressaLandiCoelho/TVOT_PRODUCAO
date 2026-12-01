// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define o contrato ou modelo ReportRepository da camada de domínio do frontend. 𓆟
import { Observable } from 'rxjs';
import { PublicationParticipation, PublicationReportFilter } from './report.entity';

export abstract class ReportRepository {
  // 𓆟 Obtém as participações de publicações que correspondem aos filtros do relatório. 𓆟
  abstract publicationParticipations(filter: PublicationReportFilter): Observable<PublicationParticipation[]>;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
