// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso update program use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors';
import { ProgramRepository } from '../../domain/program.repository';

@Injectable()
export class UpdateProgramUseCase {
  // Inicializa a classe UpdateProgramUseCase e suas dependencias.
  constructor(private readonly programs: ProgramRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { id: number; name?: string; active?: boolean }) {
    const program = await this.programs.findAggregateById(input.id);
    if (!program) throw new NotFoundError('Programação não encontrada.');
    if (input.name !== undefined) program.rename(input.name);
    if (input.active !== undefined) program.setActive(input.active);
    return this.programs.save(program);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
