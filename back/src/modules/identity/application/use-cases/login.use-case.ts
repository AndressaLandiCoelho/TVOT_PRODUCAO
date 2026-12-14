// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso de login com credenciais locais.

import { Injectable } from '@nestjs/common';
import { UnauthorizedError } from '../../../../shared/domain/errors';
import { AccessTokenIssuer } from '../../domain/access-token-issuer';
import { PasswordHasher } from '../../domain/password-hasher';
import { UserRepository } from '../../domain/user.repository';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: AccessTokenIssuer,
  ) {}

  async execute(input: { email: string; password: string }): Promise<{ accessToken: string }> {
    const user = await this.users.findByEmail(input.email.trim().toLowerCase());
    const passwordOk = user ? await this.hasher.compare(input.password, user.passwordHash) : false;
    if (!user || !passwordOk || !user.active) {
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    const accessToken = await this.tokens.issue({ userId: user.id as number, roles: user.roles });
    return { accessToken };
  }
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
