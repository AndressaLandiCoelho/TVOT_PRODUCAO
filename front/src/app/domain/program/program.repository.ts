// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o contrato ou modelo ProgramRepository da camada de domínio do frontend.
import { Observable } from 'rxjs';
import { Program } from './program.entity';

export abstract class ProgramRepository {
  // 𓆟 Define ou executa a consulta que lista os registros disponíveis conforme os filtros informados. 𓆟
  abstract list(): Observable<Program[]>;
  // 𓆟 Cria valor correspondente. 𓆟
  abstract create(name: string): Observable<Program>;
  // 𓆟 Atualiza valor correspondente. 𓆟
  abstract update(id: number, changes: { name?: string; active?: boolean }): Observable<Program>;
  // 𓆟 Adiciona publicações. 𓆟
  abstract addPublications(id: number, publicationIds: number[]): Observable<Program>;
  // 𓆟 Remove item. 𓆟
  abstract removeEntry(id: number, entryId: number): Observable<Program>;
  // 𓆟 Gera player token. 𓆟
  abstract generatePlayerToken(id: number): Observable<string>;
  // 𓆟 Exclui valor correspondente. 𓆟
  abstract delete(id: number): Observable<void>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
