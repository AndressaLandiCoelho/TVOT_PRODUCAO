// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso de login por OTHub.

import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConflictError, UnauthorizedError } from '../../../../shared/domain/errors';
import { Role } from '../../../../shared/domain/role';
import { AccessTokenIssuer } from '../../domain/access-token-issuer';
import { ExternalIdentityProvider } from '../../domain/external-identity.provider';
import { PasswordHasher } from '../../domain/password-hasher';
import { MAX_USER_NAME_LENGTH, User } from '../../domain/user.entity';
import { UserRepository } from '../../domain/user.repository';

@Injectable()
export class LoginWithOthubUseCase {
  constructor(
    private readonly identities: ExternalIdentityProvider,
    private readonly users: UserRepository,
    private readonly tokens: AccessTokenIssuer,
    private readonly passwords: PasswordHasher,
  ) {}

  async execute(hubToken: string): Promise<{ accessToken: string }> {
    const identity = await this.identities.authenticate(hubToken);
    const email = identity.email.trim().toLowerCase();
    let user = await this.users.findByEmail(email);

    if (!user) {
      const verifiedName = identity.name?.trim();
      const name = (verifiedName && verifiedName.length >= 2 ? verifiedName : email)
        .slice(0, MAX_USER_NAME_LENGTH);
      const passwordHash = await this.passwords.hash(randomBytes(32).toString('base64url'));
      const newUser = User.create({ name, email, passwordHash, roles: [Role.EDITOR] });

      try {
        user = await this.users.save(newUser);
      } catch (error) {
        if (!(error instanceof ConflictError)) throw error;
        user = await this.users.findByEmail(email);
      }
    }

    if (!user || !user.active || user.id === null) {
      throw new UnauthorizedError('Não foi possível autenticar no TVOT.');
    }

    const accessToken = await this.tokens.issue({ userId: user.id, roles: user.roles });
    return { accessToken };
  }
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
