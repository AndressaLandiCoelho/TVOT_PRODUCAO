// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso de redefinicao da senha de usuario.

import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { PasswordHasher } from '../../domain/password-hasher';
import { UserRepository } from '../../domain/user.repository';
import { InitialAdminPolicy } from '../initial-admin.policy';

@Injectable()
export class ResetUserPasswordUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly initialAdmin: InitialAdminPolicy,
  ) {}

  async execute(userId: number): Promise<string> {
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundError('Usuário não encontrado.');
    if (this.initialAdmin.isInitialAdmin(user)) {
      throw new ConflictError('A senha do administrador inicial não pode ser redefinida pela aplicação.');
    }

    let temporaryPassword: string;
    do {
      temporaryPassword = randomBytes(32).toString('base64url');
    } while (!/[A-Za-z]/.test(temporaryPassword) || !/\d/.test(temporaryPassword));

    await this.users.updatePasswordHash(userId, await this.hasher.hash(temporaryPassword));
    return temporaryPassword;
  }
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
