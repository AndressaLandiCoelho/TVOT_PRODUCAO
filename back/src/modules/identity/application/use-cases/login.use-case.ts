// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso login use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { UnauthorizedError } from '../../../../shared/domain/errors';
import { AccessTokenIssuer } from '../../domain/access-token-issuer';
import { PasswordHasher } from '../../domain/password-hasher';
import { UserRepository } from '../../domain/user.repository';

@Injectable()
export class LoginUseCase {
  // Inicializa a classe LoginUseCase e suas dependencias.
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: AccessTokenIssuer,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { email: string; password: string }): Promise<{ accessToken: string }> {
    const user = await this.users.findByEmail(input.email.trim().toLowerCase());
    const passwordOk = user ? await this.hasher.compare(input.password, user.passwordHash) : false;
    // ☆ ★ ✮ Mensagem única para "usuário inexistente", "senha errada" e "inativo": não revela qual falhou. ☆ ★ ✮
    if (!user || !passwordOk || !user.active) throw new UnauthorizedError('Credenciais inválidas.');
    const accessToken = await this.tokens.issue({ userId: user.id as number, roles: user.roles });
    return { accessToken };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
