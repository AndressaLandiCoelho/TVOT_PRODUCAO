// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso update user roles use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { Role } from '../../../../shared/domain/role';
import { UserRepository } from '../../domain/user.repository';
import { InitialAdminPolicy } from '../initial-admin.policy';
import { toUserView, UserView } from '../user.view';

@Injectable()
export class UpdateUserRolesUseCase {
  // Inicializa a classe UpdateUserRolesUseCase e suas dependencias.
  constructor(
    private readonly users: UserRepository,
    private readonly initialAdmin: InitialAdminPolicy,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { userId: number; roles: Role[] }): Promise<UserView> {
    return this.users.withAdminMutation(async (users) => {
      const user = await users.findById(input.userId);
      if (!user) throw new NotFoundError('Usuário não encontrado.');

      if (this.initialAdmin.isInitialAdmin(user)) {
        if (!user.hasSameRoles(input.roles)) {
          throw new ConflictError('Os papéis do administrador inicial não podem ser alterados pela aplicação.');
        }
        return toUserView(user);
      }

      const wasAdmin = user.isAdmin;
      user.changeRoles(input.roles); // valida papéis (lança ValidationError)

      if (wasAdmin && !user.isAdmin && user.active && (await users.countActiveAdmins()) <= 1) {
        throw new ConflictError('Não é possível remover o papel ADMIN do último administrador ativo.');
      }
      return toUserView(await users.save(user));
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
