// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa o login por OTHub e o tratamento dos resultados de autenticacao.

import { UnauthorizedError } from '../../../../shared/domain/errors';
import { Role } from '../../../../shared/domain/role';
import { AccessTokenIssuer } from '../../domain/access-token-issuer';
import { ExternalIdentityProvider } from '../../domain/external-identity.provider';
import { PasswordHasher } from '../../domain/password-hasher';
import { User } from '../../domain/user.entity';
import { UserRepository } from '../../domain/user.repository';
import { Email } from '../../domain/email.vo';
import { LoginWithOthubUseCase } from './login-with-othub.use-case';
import { AdminMutationSession } from '../../domain/user.repository';
import { PaginatedItems, Pagination } from '../../../../shared/domain/pagination';

class TestExternalIdentityProvider extends ExternalIdentityProvider {
  async authenticate(): Promise<{ email: string; name: string }> {
    return { email: '  USER@example.com ', name: ' Verified User ' };
  }
}

class TestPasswordHasher extends PasswordHasher {
  hashedValue = '';
  async hash(plain: string): Promise<string> {
    this.hashedValue = plain;
    return 'hashed-random-password';
  }
  async compare(): Promise<boolean> { return false; }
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

  async save(user: User): Promise<User> {
    if (user.id !== null) return user;
    this.user = User.restore({
      id: 8,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      roles: user.roles,
      active: user.active,
    });
    return this.user;
  }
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
    const useCase = new LoginWithOthubUseCase(new TestExternalIdentityProvider(), users, tokens, new TestPasswordHasher());

    await expect(useCase.execute('validated-hub-token')).resolves.toEqual({
      accessToken: 'tvot-access-token',
    });

    expect(users.requestedEmail).toBe('user@example.com');
    expect(tokens.issuedPayload).toEqual({ userId: 7, roles: [Role.EDITOR] });
  });

  it('provisions a non-admin TVOT user for a verified OTHub identity', async () => {
    const users = new TestUserRepository();
    users.user = null;
    const tokens = new TestAccessTokenIssuer();
    const passwords = new TestPasswordHasher();
    const useCase = new LoginWithOthubUseCase(new TestExternalIdentityProvider(), users, tokens, passwords);

    await expect(useCase.execute('validated-hub-token')).resolves.toEqual({
      accessToken: 'tvot-access-token',
    });
    const provisionedUser = users.user as User | null;
    expect(users.requestedEmail).toBe('user@example.com');
    expect(provisionedUser?.name).toBe('Verified User');
    expect(provisionedUser?.active).toBe(true);
    expect(provisionedUser?.roles).toEqual([Role.EDITOR]);
    expect(passwords.hashedValue).toHaveLength(43);
    expect(tokens.issuedPayload).toEqual({ userId: 8, roles: [Role.EDITOR] });
  });

  it('rejects inactive TVOT users without issuing a token', async () => {
    const users = new TestUserRepository();
    const tokens = new TestAccessTokenIssuer();
    const useCase = new LoginWithOthubUseCase(new TestExternalIdentityProvider(), users, tokens, new TestPasswordHasher());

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

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
