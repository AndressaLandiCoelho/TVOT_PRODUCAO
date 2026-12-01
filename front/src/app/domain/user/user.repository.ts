// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define o contrato ou modelo UserRepository da camada de domínio do frontend. 𓆟
import { Observable } from 'rxjs';
import { NewUser, Role, User } from './user.entity';

export abstract class UserRepository {
  // 𓆟 Obtém os dados do usuário autenticado. 𓆟
  abstract me(): Observable<User>;
  // 𓆟 Define ou executa a consulta que lista os registros disponíveis conforme os filtros informados. 𓆟
  abstract list(): Observable<User[]>;
  // 𓆟 Cria valor correspondente. 𓆟
  abstract create(input: NewUser): Observable<User>;
  // 𓆟 Atualiza roles. 𓆟
  abstract updateRoles(id: number, roles: Role[]): Observable<User>;
  // 𓆟 Define ativo. 𓆟
  abstract setActive(id: number, active: boolean): Observable<User>;
  // 𓆟 Redefine senha. 𓆟
  abstract resetPassword(id: number): Observable<string>;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
