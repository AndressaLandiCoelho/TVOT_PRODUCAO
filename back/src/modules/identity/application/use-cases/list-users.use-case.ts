// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso list users use case da aplicacao.
import { Injectable } from '@nestjs/common';
import {
  normalizePagination,
  PaginatedView,
  PaginationInput,
  toPaginatedView,
} from '../../../../shared/application/pagination';
import { UserRepository } from '../../domain/user.repository';
import { toUserView, UserView } from '../user.view';

@Injectable()
export class ListUsersUseCase {
  // Inicializa a classe ListUsersUseCase e suas dependencias.
  constructor(private readonly users: UserRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: PaginationInput = {}): Promise<PaginatedView<UserView>> {
    const pagination = normalizePagination(input);
    const result = await this.users.list(pagination);
    return toPaginatedView(result.items.map(toUserView), result.total, pagination);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
