// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o contrato ou modelo ScheduleRepository da camada de domínio do frontend.
import { Observable } from 'rxjs';
import { NewScheduleEntry, ScheduleChanges, ScheduleEntry, ScheduleFilter } from './schedule.entity';

export abstract class ScheduleRepository {
  // 𓆟 Define ou executa a consulta que lista os registros disponíveis conforme os filtros informados. 𓆟
  abstract list(filter?: ScheduleFilter): Observable<ScheduleEntry[]>;
  // 𓆟 Obtém os identificadores das publicações expiradas de um programa. 𓆟
  abstract expiredPublicationIds(programId: number): Observable<number[]>;
  // 𓆟 Cria valor correspondente. 𓆟
  abstract create(input: NewScheduleEntry): Observable<ScheduleEntry>;
  // 𓆟 Atualiza valor correspondente. 𓆟
  abstract update(id: number, changes: ScheduleChanges): Observable<ScheduleEntry>;
  // 𓆟 Exclui valor correspondente. 𓆟
  abstract delete(id: number): Observable<void>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
