// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso delete program use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors';
import { ProgramDeletionPort } from '../program-deletion.port';
import { ProgramRepository } from '../../domain/program.repository';

@Injectable()
export class DeleteProgramUseCase {
  // Inicializa a classe DeleteProgramUseCase e suas dependencias.
  constructor(
    private readonly programs: ProgramRepository,
    private readonly deletion: ProgramDeletionPort,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(id: number): Promise<void> {
    if (!(await this.programs.findAggregateById(id))) {
      throw new NotFoundError('Programação não encontrada.');
    }

    await this.deletion.deleteWithScheduleEntries(id);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
