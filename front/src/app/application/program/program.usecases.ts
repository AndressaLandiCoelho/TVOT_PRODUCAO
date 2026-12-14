// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os casos de uso de programa, coordenando as operações da aplicação a partir dos contratos de domínio.
import { Injectable, inject } from '@angular/core';
import { ProgramRepository } from '@domain/program/program.repository';

@Injectable({ providedIn: 'root' })
export class ListProgramsUseCase {
  private repository = inject(ProgramRepository);
  // 𓆟 Executa o caso de uso que lista os programas. 𓆟
  execute() { return this.repository.list(); }
}

@Injectable({ providedIn: 'root' })
export class CreateProgramUseCase {
  private repository = inject(ProgramRepository);
  // 𓆟 Executa o caso de uso que cria um programa. 𓆟
  execute(name: string) { return this.repository.create(name); }
}

@Injectable({ providedIn: 'root' })
export class UpdateProgramUseCase {
  private repository = inject(ProgramRepository);
  // 𓆟 Executa o caso de uso que atualiza um programa. 𓆟
  execute(id: number, changes: { name?: string; active?: boolean }) { return this.repository.update(id, changes); }
}

@Injectable({ providedIn: 'root' })
export class AddProgramEntriesUseCase {
  private repository = inject(ProgramRepository);
  // 𓆟 Executa o caso de uso que adiciona publicações e agendamentos ao programa. 𓆟
  execute(id: number, publicationIds: number[]) { return this.repository.addPublications(id, publicationIds); }
}

@Injectable({ providedIn: 'root' })
export class RemoveProgramEntryUseCase {
  private repository = inject(ProgramRepository);
  // 𓆟 Executa o caso de uso que remove uma entrada do programa. 𓆟
  execute(id: number, entryId: number) { return this.repository.removeEntry(id, entryId); }
}

@Injectable({ providedIn: 'root' })
export class GenerateProgramPlayerTokenUseCase {
  private repository = inject(ProgramRepository);
  // 𓆟 Executa o caso de uso que gera um token para o player do programa. 𓆟
  execute(id: number) { return this.repository.generatePlayerToken(id); }
}

@Injectable({ providedIn: 'root' })
export class DeleteProgramUseCase {
  private repository = inject(ProgramRepository);
  // 𓆟 Executa o caso de uso que exclui um programa. 𓆟
  execute(id: number) { return this.repository.delete(id); }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
