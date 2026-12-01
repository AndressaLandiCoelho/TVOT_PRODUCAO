// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa os casos de uso de usuário, coordenando as operações da aplicação a partir dos contratos de domínio. 𓆟
import { Injectable, inject } from '@angular/core';
import { NewUser, Role } from '@domain/user/user.entity';
import { UserRepository } from '@domain/user/user.repository';

@Injectable({ providedIn: 'root' })
export class ListUsersUseCase {
  private repo = inject(UserRepository);
  // 𓆟 Executa o caso de uso que lista os usuários. 𓆟
  execute() { return this.repo.list(); }
}

@Injectable({ providedIn: 'root' })
export class CreateUserUseCase {
  private repo = inject(UserRepository);
  // 𓆟 Executa o caso de uso que cria um usuário. 𓆟
  execute(input: NewUser) { return this.repo.create(input); }
}

@Injectable({ providedIn: 'root' })
export class ChangeUserRolesUseCase {
  private repo = inject(UserRepository);
  // 𓆟 Executa o caso de uso que atualiza os perfis de acesso do usuário. 𓆟
  execute(id: number, roles: Role[]) { return this.repo.updateRoles(id, roles); }
}

@Injectable({ providedIn: 'root' })
export class SetUserActiveUseCase {
  private repo = inject(UserRepository);
  // 𓆟 Executa o caso de uso que altera a situação ativa do usuário. 𓆟
  execute(id: number, active: boolean) { return this.repo.setActive(id, active); }
}

@Injectable({ providedIn: 'root' })
export class ResetUserPasswordUseCase {
  private repo = inject(UserRepository);
  // 𓆟 Executa o caso de uso que redefine a senha do usuário. 𓆟
  execute(id: number) { return this.repo.resetPassword(id); }
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
