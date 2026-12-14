// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de publication.http com os serviços externos e a infraestrutura do frontend.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  NewPublication, Publication, PublicationChanges, PublicationFilter,
} from '@domain/publication/publication.entity';
import { PublicationRepository } from '@domain/publication/publication.repository';
import { api } from '../http/api';
import { getAllPages } from '../http/paginated-api';

interface PublicationApiResponse {
  id: number;
  title: string;
  content?: string | null;
  type: Publication['type'];
  status?: string | null;
  displaySeconds?: number | null;
  originalDurationSeconds?: number | null;
  linkUrl?: string | null;
  mediaId?: number | null;
  mediaFileId?: number | null;
  media?: { id?: number | null } | null;
  createdByName?: string;
  programNames?: string[] | null;
  createdAt?: string;
}

const toPublication = (r: PublicationApiResponse): Publication => ({
  id: r.id,
  title: r.title,
  content: r.content ?? null,
  type: r.type,
  status: r.status ?? '',
  displaySeconds: r.displaySeconds ?? null,
  originalDurationSeconds: r.originalDurationSeconds ?? null,
  linkUrl: r.linkUrl ?? null,
  mediaId: r.mediaId ?? r.mediaFileId ?? r.media?.id ?? null,
  createdByName: r.createdByName,
  programNames: r.programNames ?? [],
  createdAt: r.createdAt,
});

@Injectable()
export class HttpPublicationRepository extends PublicationRepository {
  private http = inject(HttpClient);

  // 𓆟 Define ou executa a consulta que lista os registros disponíveis conforme os filtros informados. 𓆟
  list(filter: PublicationFilter = {}): Observable<Publication[]> {
    return getAllPages<PublicationApiResponse>(this.http, api('/publications'), {
      status: filter.status,
      type: filter.type,
    }).pipe(map(publications => publications.map(toPublication)));
  }

  // 𓆟 Obtém valor correspondente. 𓆟
  get(id: number): Observable<Publication> {
    return this.http.get<PublicationApiResponse>(api(`/publications/${id}`)).pipe(map(toPublication));
  }

  /** multipart/form-data, conforme o contrato da API. */
  // 𓆟 Cria valor correspondente. 𓆟
  create(input: NewPublication): Observable<Publication> {
    const form = new FormData();
    form.append('title', input.title.trim());
    form.append('type', input.type);
    if (input.type === 'MESSAGE' && input.content) form.append('content', input.content);
    if (input.type !== 'MESSAGE' && input.displaySeconds) form.append('displaySeconds', String(input.displaySeconds));
    if (input.type === 'VIDEO' && input.originalDurationSeconds) form.append('originalDurationSeconds', String(input.originalDurationSeconds));
    if (input.type === 'LINK' && input.linkUrl) form.append('linkUrl', input.linkUrl);
    if ((input.type === 'IMAGE' || input.type === 'VIDEO') && input.file) form.append('file', input.file);
    return this.http.post<PublicationApiResponse>(api('/publications'), form).pipe(map(toPublication));
  }

  // 𓆟 Atualiza valor correspondente. 𓆟
  update(id: number, changes: PublicationChanges): Observable<Publication> {
    return this.http.patch<PublicationApiResponse>(api(`/publications/${id}`), changes).pipe(map(toPublication));
  }

  // 𓆟 Publica a publicação selecionada e retorna seus dados atualizados. 𓆟
  publish(id: number): Observable<Publication> {
    return this.http.post<PublicationApiResponse>(api(`/publications/${id}/publish`), {}).pipe(map(toPublication));
  }

  // 𓆟 Retira a publicação do estado publicado e retorna seus dados atualizados. 𓆟
  unpublish(id: number): Observable<Publication> {
    return this.http.post<PublicationApiResponse>(api(`/publications/${id}/unpublish`), {}).pipe(map(toPublication));
  }

  // 𓆟 Exclui valor correspondente. 𓆟
  delete(id: number): Observable<void> { return this.http.delete<void>(api(`/publications/${id}`)); }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
