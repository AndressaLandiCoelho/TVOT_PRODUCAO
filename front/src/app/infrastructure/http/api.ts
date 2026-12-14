// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de api com os serviços externos e a infraestrutura do frontend.
import { environment } from '@env/environment';

export const api = (path: string): string => `${environment.apiUrl}${path}`;

/** Remove campos nulos/indefinidos de um objeto de query. */
// 𓆟 Remove da consulta os parâmetros sem valor antes de enviá-la à API. 𓆟
export function cleanParams(obj: Record<string, string | number | undefined | null>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)]),
  );
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
