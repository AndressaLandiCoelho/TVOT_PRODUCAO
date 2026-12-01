// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso remove program entry use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { ProgramRepository } from '../../domain/program.repository';

@Injectable()
export class RemoveProgramEntryUseCase {
  // Inicializa a classe RemoveProgramEntryUseCase e suas dependencias.
  constructor(private readonly programs: ProgramRepository) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  execute(programId: number, entryId: number) {
    return this.programs.removeEntry(programId, entryId);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
