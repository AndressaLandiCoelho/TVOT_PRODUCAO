// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de user.http com os serviços externos e a infraestrutura do frontend.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Role, User } from '@domain/user/user.entity';
import { UserRepository } from '@domain/user/user.repository';
import { api } from '../http/api';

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
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
