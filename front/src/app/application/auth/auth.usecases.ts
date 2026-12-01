// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa os casos de uso de autenticação, coordenando as operações da aplicação a partir dos contratos de domínio. 𓆟
import { Injectable, inject } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { AuthRepository, SessionStore } from '@domain/auth/auth.repository';
import { User } from '@domain/user/user.entity';
import { UserRepository } from '@domain/user/user.repository';

@Injectable({ providedIn: 'root' })
export class LoginUseCase {
  private auth = inject(AuthRepository);
  private session = inject(SessionStore);
  private users = inject(UserRepository);

  // 𓆟 Executa o caso de uso que autentica o usuário e inicia sua sessão. 𓆟
  execute(email: string, password: string): Observable<User> {
    return this.auth.login(email.trim(), password).pipe(
      tap(token => this.session.setToken(token)),
      switchMap(() => this.users.me()),
    );
  }
}

@Injectable({ providedIn: 'root' })
export class LogoutUseCase {
  private session = inject(SessionStore);
  // 𓆟 Executa o caso de uso que encerra a sessão atual. 𓆟
  execute(): void { this.session.clear(); }
}

@Injectable({ providedIn: 'root' })
export class GetCurrentUserUseCase {
  private users = inject(UserRepository);
  // 𓆟 Executa o caso de uso que obtém os dados do usuário autenticado. 𓆟
  execute(): Observable<User> { return this.users.me(); }
}

@Injectable({ providedIn: 'root' })
export class ChangeOwnPasswordUseCase {
  private auth = inject(AuthRepository);
  // 𓆟 Executa o caso de uso que altera a senha do usuário autenticado. 𓆟
  execute(currentPassword: string, newPassword: string): Observable<void> {
    return this.auth.changePassword(currentPassword, newPassword);
  }
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
