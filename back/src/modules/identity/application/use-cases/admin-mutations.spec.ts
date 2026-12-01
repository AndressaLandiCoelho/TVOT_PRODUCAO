// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de admin mutations.
import { ConflictError } from '../../../../shared/domain/errors';
import { Role } from '../../../../shared/domain/role';
import { Email } from '../../domain/email.vo';
import { User } from '../../domain/user.entity';
import { AdminMutationSession, UserRepository } from '../../domain/user.repository';
import { PaginatedItems, Pagination } from '../../../../shared/domain/pagination';
import { InitialAdminPolicy } from '../initial-admin.policy';
import { SetUserActiveUseCase } from './set-user-active.use-case';
import { UpdateUserRolesUseCase } from './update-user-roles.use-case';

class InMemoryUserRepository extends UserRepository {
  adminMutationCalls = 0;

  // Inicializa a classe InMemoryUserRepository e suas dependencias.
  constructor(
    private user: User,
    private readonly activeAdminCount: number,
  ) {
    super();
  }

  // Persiste save no armazenamento apropriado.
  async save(user: User): Promise<User> {
    this.user = user;
    return user;
  }

  // Busca e retorna find By Id para uso pela aplicacao.
  async findById(id: number): Promise<User | null> {
    return this.user.id === id ? this.user : null;
  }

  // Busca e retorna find By Email para uso pela aplicacao.
  async findByEmail(): Promise<User | null> {
    return null;
  }

  // Lista ou organiza list para uso pela aplicacao.
  async list(_pagination: Pagination): Promise<PaginatedItems<User>> {
    return { items: [this.user], total: 1 };
  }

  // Implementa a operacao with Admin Mutation da classe InMemoryUserRepository.
  async withAdminMutation<T>(operation: (session: AdminMutationSession) => Promise<T>): Promise<T> {
    this.adminMutationCalls += 1;
    return operation({
      save: (user) => this.save(user),
      findById: (id) => this.findById(id),
      countActiveAdmins: async () => this.activeAdminCount,
    });
  }

  // Atualiza update Password Hash conforme os dados recebidos.
  async updatePasswordHash(): Promise<void> {}
}

// Cria ou converte create Admin para o formato esperado.
function createAdmin(
  email = 'admin@example.com',
  roles: Role[] = [Role.ADMIN],
): User {
  return User.restore({
    id: 1,
    name: 'Admin',
    email: Email.create(email),
    passwordHash: 'hash',
    roles,
    active: true,
  });
}

function createInitialAdminPolicy(email = 'bootstrap@example.com'): InitialAdminPolicy {
  return new InitialAdminPolicy(email);
}

describe('admin mutations', () => {
  it('prevents removing the last active ADMIN role', async () => {
    const repository = new InMemoryUserRepository(createAdmin(), 1);
    const useCase = new UpdateUserRolesUseCase(repository, createInitialAdminPolicy());

    await expect(useCase.execute({ userId: 1, roles: [Role.EDITOR] })).rejects.toBeInstanceOf(ConflictError);
    expect(repository.adminMutationCalls).toBe(1);
  });

  it('prevents deactivating the last active ADMIN', async () => {
    const repository = new InMemoryUserRepository(createAdmin(), 1);
    const useCase = new SetUserActiveUseCase(repository, createInitialAdminPolicy());

    await expect(useCase.execute({ userId: 1, active: false })).rejects.toBeInstanceOf(ConflictError);
    expect(repository.adminMutationCalls).toBe(1);
  });

  it('prevents deactivating the initial admin even when other admins exist', async () => {
    const repository = new InMemoryUserRepository(createAdmin(), 2);
    const useCase = new SetUserActiveUseCase(repository, createInitialAdminPolicy('admin@example.com'));

    await expect(useCase.execute({ userId: 1, active: false })).rejects.toThrow(
      'O administrador inicial não pode ser desativado.',
    );
  });

  it('prevents changing the initial admin roles through the application', async () => {
    const repository = new InMemoryUserRepository(
      createAdmin('admin@example.com', [Role.ADMIN, Role.EDITOR]),
      2,
    );
    const useCase = new UpdateUserRolesUseCase(repository, createInitialAdminPolicy(' ADMIN@EXAMPLE.COM '));

    await expect(useCase.execute({ userId: 1, roles: [Role.EDITOR] })).rejects.toThrow(
      'Os papéis do administrador inicial não podem ser alterados pela aplicação.',
    );
    expect((await repository.findById(1))?.roles).toEqual([Role.ADMIN, Role.EDITOR]);

    await expect(useCase.execute({ userId: 1, roles: [Role.EDITOR, Role.ADMIN] })).resolves.toMatchObject({
      roles: [Role.ADMIN, Role.EDITOR],
    });
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
