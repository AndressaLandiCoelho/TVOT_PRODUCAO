// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de report.http com os serviços externos e a infraestrutura do frontend.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PublicationParticipation, PublicationReportFilter } from '@domain/report/report.entity';
import { ReportRepository } from '@domain/report/report.repository';
import { api } from '../http/api';
import { getAllPages } from '../http/paginated-api';

@Injectable()
export class HttpReportRepository extends ReportRepository {
  private http = inject(HttpClient);

  // 𓆟 Obtém as participações de publicações que correspondem aos filtros do relatório. 𓆟
  publicationParticipations(filter: PublicationReportFilter): Observable<PublicationParticipation[]> {
    return getAllPages<PublicationParticipation>(this.http, api('/reports/publications'), {
      from: filter.from,
      to: filter.to,
      query: filter.query,
      authorId: filter.authorId,
      status: filter.status,
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
