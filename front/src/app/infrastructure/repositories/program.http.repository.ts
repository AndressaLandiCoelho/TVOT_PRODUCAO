// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de program.http com os serviços externos e a infraestrutura do frontend.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Program } from '@domain/program/program.entity';
import { ProgramRepository } from '@domain/program/program.repository';
import { api } from '../http/api';
import { getAllPages } from '../http/paginated-api';

interface ProgramEntryApiResponse {
  id: number;
  position: number;
  publicationId: number;
  publicationTitle: string;
  publicationContent: string | null;
  publicationType: Program['entries'][number]['publicationType'];
  publicationStatus: string;
  displaySeconds: number | null;
  originalDurationSeconds: number | null;
  mediaFileId: number | null;
  linkUrl: string | null;
}

interface ProgramApiResponse {
  id: number;
  name: string;
  active: boolean;
  createdById: number;
  entries: ProgramEntryApiResponse[];
}

const toProgram = (response: ProgramApiResponse): Program => ({
  id: response.id,
  name: response.name,
  active: response.active,
  createdById: response.createdById,
  entries: response.entries.map(entry => ({ ...entry })),
});

@Injectable()
export class HttpProgramRepository extends ProgramRepository {
  private http = inject(HttpClient);

  // 𓆟 Define ou executa a consulta que lista os registros disponíveis conforme os filtros informados. 𓆟
  list(): Observable<Program[]> {
    return getAllPages<ProgramApiResponse>(this.http, api('/programs')).pipe(map(programs => programs.map(toProgram)));
  }
  // 𓆟 Cria valor correspondente. 𓆟
  create(name: string): Observable<Program> {
    return this.http.post<ProgramApiResponse>(api('/programs'), { name }).pipe(map(toProgram));
  }
  // 𓆟 Atualiza valor correspondente. 𓆟
  update(id: number, changes: { name?: string; active?: boolean }): Observable<Program> {
    return this.http.patch<ProgramApiResponse>(api(`/programs/${id}`), changes).pipe(map(toProgram));
  }
  // 𓆟 Adiciona publicações. 𓆟
  addPublications(id: number, publicationIds: number[]): Observable<Program> {
    return this.http.post<ProgramApiResponse>(api(`/programs/${id}/publications`), { publicationIds }).pipe(map(toProgram));
  }
  // 𓆟 Remove item. 𓆟
  removeEntry(id: number, entryId: number): Observable<Program> {
    return this.http.delete<ProgramApiResponse>(api(`/programs/${id}/entries/${entryId}`)).pipe(map(toProgram));
  }
  // 𓆟 Gera player token. 𓆟
  generatePlayerToken(id: number): Observable<string> {
    return this.http.post<{ token: string; playerUrl: string }>(api(`/programs/${id}/player-link`), {}).pipe(map(response => response.token));
  }
  // 𓆟 Exclui valor correspondente. 𓆟
  delete(id: number): Observable<void> {
    return this.http.delete<void>(api(`/programs/${id}`));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
