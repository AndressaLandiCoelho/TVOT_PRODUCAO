// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de schedule.http com os serviços externos e a infraestrutura do frontend.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  NewScheduleEntry, ScheduleChanges, ScheduleEntry, ScheduleFilter,
} from '@domain/schedule/schedule.entity';
import { ScheduleRepository } from '@domain/schedule/schedule.repository';
import { api } from '../http/api';
import { getAllPages } from '../http/paginated-api';

interface ScheduleApiResponse {
  id: number;
  publicationId?: number | null;
  publication?: { id?: number | null; title?: string | null } | null;
  programId?: number | null;
  date: string;
  startTime: string;
  endTime: string;
  turnSeconds?: number | null;
  title?: string | null;
  publicationTitle?: string | null;
}

const toEntry = (r: ScheduleApiResponse): ScheduleEntry => {
  const publicationId = r.publicationId ?? r.publication?.id;
  if (publicationId === null || publicationId === undefined) {
    throw new Error('A resposta da API de agendamento não contém o conteúdo associado.');
  }

  return {
    id: r.id,
    publicationId,
    programId: r.programId ?? null,
    date: String(r.date).slice(0, 10),
    startTime: String(r.startTime).slice(0, 5),
    endTime: String(r.endTime).slice(0, 5),
    turnSeconds: r.turnSeconds ?? null,
    publicationTitle: r.title ?? r.publication?.title ?? r.publicationTitle ?? undefined,
  };
};

@Injectable()
export class HttpScheduleRepository extends ScheduleRepository {
  private http = inject(HttpClient);

  // 𓆟 Define ou executa a consulta que lista os registros disponíveis conforme os filtros informados. 𓆟
  list(filter: ScheduleFilter = {}): Observable<ScheduleEntry[]> {
    return getAllPages<ScheduleApiResponse>(this.http, api('/schedule'), {
      date: filter.date,
      from: filter.from,
      to: filter.to,
    })
      .pipe(map(entries => entries.map(toEntry)));
  }

  // 𓆟 Obtém os identificadores das publicações expiradas de um programa. 𓆟
  expiredPublicationIds(programId: number): Observable<number[]> {
    return getAllPages<number>(this.http, api(`/schedule/program/${programId}/expired-publications`));
  }

  // 𓆟 Cria valor correspondente. 𓆟
  create(input: NewScheduleEntry): Observable<ScheduleEntry> {
    return this.http.post<ScheduleApiResponse>(api('/schedule'), input).pipe(map(toEntry));
  }

  // 𓆟 Atualiza valor correspondente. 𓆟
  update(id: number, changes: ScheduleChanges): Observable<ScheduleEntry> {
    return this.http.patch<ScheduleApiResponse>(api(`/schedule/${id}`), changes).pipe(map(toEntry));
  }

  // 𓆟 Exclui valor correspondente. 𓆟
  delete(id: number): Observable<void> { return this.http.delete<void>(api(`/schedule/${id}`)); }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
