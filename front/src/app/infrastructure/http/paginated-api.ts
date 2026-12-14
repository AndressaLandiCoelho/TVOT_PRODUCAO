// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de paginated-api com os serviços externos e a infraestrutura do frontend.
import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable, expand, map, reduce } from 'rxjs';
import { cleanParams } from './api';

interface PaginatedResponse<T> {
  items: T[];
  page: number;
  totalPages: number;
}

// 𓆟 Busca todas as páginas disponíveis e combina os registros em uma lista. 𓆟
export function getAllPages<T>(
  http: HttpClient,
  url: string,
  params: Record<string, string | number | undefined | null> = {},
): Observable<T[]> {
  const pageSize = 100;
  const loadPage = (page: number) => http.get<PaginatedResponse<T>>(url, {
    params: cleanParams({ ...params, page, pageSize }),
  });

  return loadPage(1).pipe(
    expand(response => response.page < response.totalPages ? loadPage(response.page + 1) : EMPTY),
    map(response => response.items),
    reduce((items, pageItems) => items.concat(pageItems), [] as T[]),
  );
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
