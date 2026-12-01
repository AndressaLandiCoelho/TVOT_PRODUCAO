// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa a integração de user.http com os serviços externos e a infraestrutura do frontend. 𓆟
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { NewUser, Role, User } from '@domain/user/user.entity';
import { UserRepository } from '@domain/user/user.repository';
import { api } from '../http/api';
import { getAllPages } from '../http/paginated-api';

interface UserApiResponse {
  id: number;
  name: string;
  email: string;
  roles?: Role[] | null;
  active?: boolean | null;
}

const toUser = (r: UserApiResponse): User => ({
  id: r.id,
  name: r.name,
  email: r.email,
  roles: r.roles ?? [],
  active: r.active ?? true,
});

@Injectable()
export class HttpUserRepository extends UserRepository {
  private http = inject(HttpClient);

  // 𓆟 Obtém os dados do usuário autenticado. 𓆟
  me(): Observable<User> { return this.http.get<UserApiResponse>(api('/users/me')).pipe(map(toUser)); }

  // 𓆟 Define ou executa a consulta que lista os registros disponíveis conforme os filtros informados. 𓆟
  list(): Observable<User[]> {
    return getAllPages<UserApiResponse>(this.http, api('/users')).pipe(map(users => users.map(toUser)));
  }

  // 𓆟 Cria valor correspondente. 𓆟
  create(input: NewUser): Observable<User> { return this.http.post<UserApiResponse>(api('/users'), input).pipe(map(toUser)); }

  // 𓆟 Atualiza roles. 𓆟
  updateRoles(id: number, roles: Role[]): Observable<User> {
    return this.http.patch<UserApiResponse>(api(`/users/${id}/roles`), { roles }).pipe(map(toUser));
  }

  // 𓆟 Define ativo. 𓆟
  setActive(id: number, active: boolean): Observable<User> {
    return this.http.patch<UserApiResponse>(api(`/users/${id}/active`), { active }).pipe(map(toUser));
  }

  // 𓆟 Redefine senha. 𓆟
  resetPassword(id: number): Observable<string> {
    return this.http.patch<{ temporaryPassword: string }>(api(`/users/${id}/password`), {}).pipe(
      map(response => response.temporaryPassword),
    );
  }
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
