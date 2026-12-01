// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso change own password use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError, UnauthorizedError, ValidationError } from '../../../../shared/domain/errors';
import { PasswordHasher } from '../../domain/password-hasher';
import { UserRepository } from '../../domain/user.repository';
import { assertStrongPassword } from '../../domain/password-policy';

@Injectable()
export class ChangeOwnPasswordUseCase {
  // Inicializa a classe ChangeOwnPasswordUseCase e suas dependencias.
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { userId: number; currentPassword: string; newPassword: string }): Promise<void> {
    const user = await this.users.findById(input.userId);
    if (!user) throw new NotFoundError('Usuário não encontrado.');
    if (!(await this.hasher.compare(input.currentPassword, user.passwordHash))) {
      throw new UnauthorizedError('A senha atual está incorreta.');
    }
    assertStrongPassword(input.newPassword);
    if (await this.hasher.compare(input.newPassword, user.passwordHash)) {
      throw new ValidationError('A nova senha deve ser diferente da senha atual.');
    }
    await this.users.updatePasswordHash(input.userId, await this.hasher.hash(input.newPassword));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
