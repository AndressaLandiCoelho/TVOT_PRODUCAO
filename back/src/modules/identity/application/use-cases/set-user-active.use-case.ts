// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso set user active use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { UserRepository } from '../../domain/user.repository';
import { InitialAdminPolicy } from '../initial-admin.policy';
import { toUserView, UserView } from '../user.view';

@Injectable()
export class SetUserActiveUseCase {
  // Inicializa a classe SetUserActiveUseCase e suas dependencias.
  constructor(
    private readonly users: UserRepository,
    private readonly initialAdmin: InitialAdminPolicy,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { userId: number; active: boolean }): Promise<UserView> {
    return this.users.withAdminMutation(async (users) => {
      const user = await users.findById(input.userId);
      if (!user) throw new NotFoundError('Usuário não encontrado.');

      if (!input.active) {
        if (this.initialAdmin.isInitialAdmin(user)) {
          throw new ConflictError('O administrador inicial não pode ser desativado.');
        }
        if (user.active && user.isAdmin && (await users.countActiveAdmins()) <= 1) {
          throw new ConflictError('Não é possível desativar o último administrador ativo.');
        }
        user.deactivate();
      } else {
        user.activate();
      }
      return toUserView(await users.save(user));
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
