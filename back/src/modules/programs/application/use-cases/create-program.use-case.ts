// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso create program use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Program } from '../../domain/program.entity';
import { ProgramRepository } from '../../domain/program.repository';

@Injectable()
export class CreateProgramUseCase {
  // Inicializa a classe CreateProgramUseCase e suas dependencias.
  constructor(private readonly programs: ProgramRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  execute(input: { name: string; createdById: number }) {
    return this.programs.create(Program.create(input));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
