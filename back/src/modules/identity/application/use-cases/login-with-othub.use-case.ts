import { Injectable } from '@nestjs/common';
import { UnauthorizedError } from '../../../../shared/domain/errors';
import { AccessTokenIssuer } from '../../domain/access-token-issuer';
import { ExternalIdentityProvider } from '../../domain/external-identity.provider';
import { UserRepository } from '../../domain/user.repository';

@Injectable()
export class LoginWithOthubUseCase {
  constructor(
    private readonly identities: ExternalIdentityProvider,
    private readonly users: UserRepository,
    private readonly tokens: AccessTokenIssuer,
  ) {}

  async execute(hubToken: string): Promise<{ accessToken: string }> {
    const identity = await this.identities.authenticate(hubToken);
    const user = await this.users.findByEmail(identity.email.trim().toLowerCase());

    if (!user || !user.active || user.id === null) {
      throw new UnauthorizedError('Não foi possível autenticar no TVOT.');
    }

    const accessToken = await this.tokens.issue({ userId: user.id, roles: user.roles });
    return { accessToken };
  }
}
