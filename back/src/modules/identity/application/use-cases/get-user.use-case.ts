// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso get user use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors';
import { UserRepository } from '../../domain/user.repository';
import { toUserView, UserView } from '../user.view';

@Injectable()
export class GetUserUseCase {
  // Inicializa a classe GetUserUseCase e suas dependencias.
  constructor(private readonly users: UserRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(id: number): Promise<UserView> {
    const user = await this.users.findById(id);
    if (!user) throw new NotFoundError('Usuário não encontrado.');
    return toUserView(user);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
