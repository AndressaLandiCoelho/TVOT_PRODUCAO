// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o contrato ou modelo MediaRepository da camada de domínio do frontend.
import { Observable } from 'rxjs';

export abstract class MediaRepository {
  /** Baixa a mídia protegida (exige autenticação). */
  // 𓆟 Define o contrato para baixar uma mídia protegida usando seu identificador. 𓆟
  abstract blob(mediaId: number): Observable<Blob>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
