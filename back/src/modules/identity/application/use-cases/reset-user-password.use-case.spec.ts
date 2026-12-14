// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa o caso de uso de redefinicao da senha de usuario.

import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { Email } from '../../domain/email.vo';
import { PasswordHasher } from '../../domain/password-hasher';
import { Role } from '../../../../shared/domain/role';
import { User } from '../../domain/user.entity';
import { UserRepository } from '../../domain/user.repository';
import { ResetUserPasswordUseCase } from './reset-user-password.use-case';
import { AdminMutationSession } from '../../domain/user.repository';
import { PaginatedItems, Pagination } from '../../../../shared/domain/pagination';
import { InitialAdminPolicy } from '../initial-admin.policy';

class InMemoryUserRepository extends UserRepository {
  passwordHash = 'old-hash';

  async save(user: User): Promise<User> { return user; }
  async findById(id: number): Promise<User | null> { return id === 1 ? this.createUser() : null; }
  async findByEmail(): Promise<User | null> { return null; }
  async list(_pagination: Pagination): Promise<PaginatedItems<User>> { return { items: [], total: 0 }; }
  async withAdminMutation<T>(operation: (session: AdminMutationSession) => Promise<T>): Promise<T> {
    throw new Error('Not used by this test.');
  }
  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    if (id === 1) this.passwordHash = passwordHash;
  }

  private createUser(email = 'user@example.com'): User {
    return User.restore({
      id: 1,
      name: 'User',
      email: Email.create(email),
      passwordHash: this.passwordHash,
      roles: [Role.EDITOR],
      active: true,
    });
  }
}

class TestPasswordHasher extends PasswordHasher {
  async hash(plain: string): Promise<string> { return `hashed:${plain}`; }
  async compare(): Promise<boolean> { return false; }
}

function createInitialAdminPolicy(email = 'bootstrap@example.com'): InitialAdminPolicy {
  return new InitialAdminPolicy(email);
}

describe('ResetUserPasswordUseCase', () => {
  it('stores a hash and returns a strong temporary password', async () => {
    const users = new InMemoryUserRepository();
    const useCase = new ResetUserPasswordUseCase(users, new TestPasswordHasher(), createInitialAdminPolicy());

    const password = await useCase.execute(1);

    expect(password).toHaveLength(43);
    expect(password).toMatch(/[A-Za-z]/);
    expect(password).toMatch(/\d/);
    expect(users.passwordHash).toBe(`hashed:${password}`);
  });

  it('does not reset a missing user', async () => {
    const users = new InMemoryUserRepository();
    const useCase = new ResetUserPasswordUseCase(users, new TestPasswordHasher(), createInitialAdminPolicy());

    await expect(useCase.execute(2)).rejects.toBeInstanceOf(NotFoundError);
    expect(users.passwordHash).toBe('old-hash');
  });

  it('does not reset the initial admin password through the application', async () => {
    const users = new InMemoryUserRepository();
    const useCase = new ResetUserPasswordUseCase(
      users,
      new TestPasswordHasher(),
      createInitialAdminPolicy('user@example.com'),
    );

    await expect(useCase.execute(1)).rejects.toBeInstanceOf(ConflictError);
    expect(users.passwordHash).toBe('old-hash');
  });
});

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
