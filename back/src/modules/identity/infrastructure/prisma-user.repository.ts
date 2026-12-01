// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de prisma user repository.
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConflictError } from '../../../shared/domain/errors';
import { paginationOffset } from '../../../shared/application/pagination';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';
import { Role } from '../../../shared/domain/role';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { Email } from '../domain/email.vo';
import { User } from '../domain/user.entity';
import { AdminMutationSession, UserRepository } from '../domain/user.repository';

interface UserRow {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  active: boolean;
  roles: { role: Role }[];
}

type UserPrismaClient = Pick<Prisma.TransactionClient, 'user' | 'userRole'>;

/** ☆ ★ ✮ Adaptador: traduz entre o modelo do Prisma (linhas) e a entidade de domínio. ☆ ★ ✮ */
@Injectable()
export class PrismaUserRepository extends UserRepository {
  // Inicializa a classe PrismaUserRepository e suas dependencias.
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  // Persiste save no armazenamento apropriado.
  async save(user: User): Promise<User> {
    try {
      if (user.id === null) return await this.saveInTransaction(this.prisma, user);
      return await this.prisma.$transaction((tx) => this.saveInTransaction(tx, user));
    } catch (e) {
      this.translatePersistenceError(e);
    }
  }

  // Busca e retorna find By Id para uso pela aplicacao.
  async findById(id: number) {
    const row = await this.prisma.user.findUnique({ where: { id }, include: { roles: true } });
    return row ? this.toDomain(row) : null;
  }

  // Implementa a operacao with Admin Mutation da classe PrismaUserRepository.
  async withAdminMutation<T>(operation: (session: AdminMutationSession) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      const locks = await tx.$queryRaw<{ id: number }[]>`
        SELECT id FROM admin_mutation_locks WHERE id = 1 FOR UPDATE
      `;
      if (locks.length !== 1) {
        throw new Error('A linha de bloqueio para mutações de administradores não foi encontrada.');
      }

      const session: AdminMutationSession = {
        findById: async (id) => {
          const row = await tx.user.findUnique({ where: { id }, include: { roles: true } });
          return row ? this.toDomain(row) : null;
        },
        countActiveAdmins: () => tx.user.count({
          where: { active: true, roles: { some: { role: 'ADMIN' } } },
        }),
        save: async (user) => {
          try {
            return await this.saveInTransaction(tx, user);
          } catch (e) {
            this.translatePersistenceError(e);
          }
        },
      };

      return operation(session);
    });
  }

  // Busca e retorna find By Email para uso pela aplicacao.
  async findByEmail(email: string) {
    const row = await this.prisma.user.findUnique({ where: { email }, include: { roles: true } });
    return row ? this.toDomain(row) : null;
  }

  // Lista ou organiza list para uso pela aplicacao.
  async list(pagination: Pagination): Promise<PaginatedItems<User>> {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        include: { roles: true },
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: paginationOffset(pagination),
        take: pagination.pageSize,
      }),
      this.prisma.user.count(),
    ]);
    return { items: rows.map((row) => this.toDomain(row)), total };
  }

  // Atualiza update Password Hash conforme os dados recebidos.
  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.prisma.user.update({ where: { id }, data: { passwordHash } });
  }

  // Persiste save In Transaction no armazenamento apropriado.
  private async saveInTransaction(client: UserPrismaClient, user: User): Promise<User> {
    const data = {
      name: user.name,
      email: user.email.value,
      passwordHash: user.passwordHash,
      active: user.active,
    };
    const roles = user.roles.map((role) => ({ role }));

    if (user.id === null) {
      const row = await client.user.create({
        data: { ...data, roles: { create: roles } },
        include: { roles: true },
      });
      return this.toDomain(row);
    }

    await client.userRole.deleteMany({ where: { userId: user.id } });
    const row = await client.user.update({
      where: { id: user.id },
      data: { ...data, roles: { create: roles } },
      include: { roles: true },
    });
    return this.toDomain(row);
  }

  // Implementa a operacao translate Persistence Error da classe PrismaUserRepository.
  private translatePersistenceError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ConflictError('Já existe um usuário com este e-mail ou token.');
    }
    throw error;
  }

  // Cria ou converte to Domain para o formato esperado.
  private toDomain(row: UserRow): User {
    return User.restore({
      id: row.id,
      name: row.name,
      email: Email.create(row.email),
      passwordHash: row.passwordHash,
      roles: row.roles.map((r) => r.role),
      active: row.active,
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
