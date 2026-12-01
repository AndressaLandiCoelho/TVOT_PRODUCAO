// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso list programs use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { normalizePagination, PaginatedView, PaginationInput, toPaginatedView } from '../../../../shared/application/pagination';
import { ProgramView } from '../program.view';
import { ProgramRepository } from '../../domain/program.repository';

@Injectable()
export class ListProgramsUseCase {
  // Inicializa a classe ListProgramsUseCase e suas dependencias.
  constructor(private readonly programs: ProgramRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: PaginationInput = {}): Promise<PaginatedView<ProgramView>> {
    const pagination = normalizePagination(input);
    const result = await this.programs.list(pagination);
    return toPaginatedView(result.items, result.total, pagination);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
