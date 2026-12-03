import { UnauthorizedError } from '../../../../shared/domain/errors';
import { Role } from '../../../../shared/domain/role';
import { AccessTokenIssuer } from '../../domain/access-token-issuer';
import { ExternalIdentityProvider } from '../../domain/external-identity.provider';
import { User } from '../../domain/user.entity';
import { UserRepository } from '../../domain/user.repository';
import { Email } from '../../domain/email.vo';
import { LoginWithOthubUseCase } from './login-with-othub.use-case';
import { AdminMutationSession } from '../../domain/user.repository';
import { PaginatedItems, Pagination } from '../../../../shared/domain/pagination';

class TestExternalIdentityProvider extends ExternalIdentityProvider {
  async authenticate(): Promise<{ email: string }> {
    return { email: '  USER@example.com ' };
  }
}

class TestUserRepository extends UserRepository {
  requestedEmail = '';
  user: User | null = User.restore({
    id: 7,
    name: 'User',
    email: Email.create('user@example.com'),
    passwordHash: 'unused',
    roles: [Role.EDITOR],
    active: true,
  });

  async save(user: User): Promise<User> { return user; }
  async findById(): Promise<User | null> { return null; }
  async findByEmail(email: string): Promise<User | null> {
    this.requestedEmail = email;
    return this.user;
  }
  async list(_pagination: Pagination): Promise<PaginatedItems<User>> { return { items: [], total: 0 }; }
  async withAdminMutation<T>(_operation: (session: AdminMutationSession) => Promise<T>): Promise<T> {
    throw new Error('Not used by this test.');
  }
  async updatePasswordHash(): Promise<void> {}
}

class TestAccessTokenIssuer extends AccessTokenIssuer {
  issuedPayload: { userId: number; roles: Role[] } | null = null;
  async issue(payload: { userId: number; roles: Role[] }): Promise<string> {
    this.issuedPayload = payload;
    return 'tvot-access-token';
  }
}

describe('LoginWithOthubUseCase', () => {
  it('uses the verified email and TVOT roles to issue a TVOT token', async () => {
    const users = new TestUserRepository();
    const tokens = new TestAccessTokenIssuer();
    const useCase = new LoginWithOthubUseCase(new TestExternalIdentityProvider(), users, tokens);

    await expect(useCase.execute('validated-hub-token')).resolves.toEqual({
      accessToken: 'tvot-access-token',
    });

    expect(users.requestedEmail).toBe('user@example.com');
    expect(tokens.issuedPayload).toEqual({ userId: 7, roles: [Role.EDITOR] });
  });

  it('rejects unknown and inactive TVOT users without issuing a token', async () => {
    const users = new TestUserRepository();
    const tokens = new TestAccessTokenIssuer();
    const useCase = new LoginWithOthubUseCase(new TestExternalIdentityProvider(), users, tokens);

    users.user = null;
    await expect(useCase.execute('validated-hub-token')).rejects.toBeInstanceOf(UnauthorizedError);
    expect(tokens.issuedPayload).toBeNull();

    users.user = User.restore({
      id: 7,
      name: 'User',
      email: Email.create('user@example.com'),
      passwordHash: 'unused',
      roles: [Role.EDITOR],
      active: false,
    });
    await expect(useCase.execute('validated-hub-token')).rejects.toBeInstanceOf(UnauthorizedError);
    expect(tokens.issuedPayload).toBeNull();
  });
});
