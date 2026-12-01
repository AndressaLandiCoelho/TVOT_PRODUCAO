// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso create user use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { ConflictError } from '../../../../shared/domain/errors';
import { Role } from '../../../../shared/domain/role';
import { PasswordHasher } from '../../domain/password-hasher';
import { assertStrongPassword } from '../../domain/password-policy';
import { User } from '../../domain/user.entity';
import { UserRepository } from '../../domain/user.repository';
import { toUserView, UserView } from '../user.view';

@Injectable()
export class CreateUserUseCase {
  // Inicializa a classe CreateUserUseCase e suas dependencias.
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { name: string; email: string; password: string; roles: Role[] }): Promise<UserView> {
    assertStrongPassword(input.password);
    const existing = await this.users.findByEmail(input.email.trim().toLowerCase());
    if (existing) throw new ConflictError('Já existe um usuário com este e-mail.');

    const user = User.create({
      name: input.name,
      email: input.email,
      passwordHash: await this.hasher.hash(input.password),
      roles: input.roles,
    });
    return toUserView(await this.users.save(user));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
