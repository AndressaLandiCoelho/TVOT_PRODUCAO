// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o contrato ou modelo PublicationRepository da camada de domínio do frontend.
import { Observable } from 'rxjs';
import { NewPublication, Publication, PublicationChanges, PublicationFilter } from './publication.entity';

export abstract class PublicationRepository {
  // 𓆟 Define ou executa a consulta que lista os registros disponíveis conforme os filtros informados. 𓆟
  abstract list(filter?: PublicationFilter): Observable<Publication[]>;
  // 𓆟 Obtém valor correspondente. 𓆟
  abstract get(id: number): Observable<Publication>;
  // 𓆟 Cria valor correspondente. 𓆟
  abstract create(input: NewPublication): Observable<Publication>;
  // 𓆟 Atualiza valor correspondente. 𓆟
  abstract update(id: number, changes: PublicationChanges): Observable<Publication>;
  // 𓆟 Publica a publicação selecionada e retorna seus dados atualizados. 𓆟
  abstract publish(id: number): Observable<Publication>;
  // 𓆟 Retira a publicação do estado publicado e retorna seus dados atualizados. 𓆟
  abstract unpublish(id: number): Observable<Publication>;
  // 𓆟 Exclui valor correspondente. 𓆟
  abstract delete(id: number): Observable<void>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
