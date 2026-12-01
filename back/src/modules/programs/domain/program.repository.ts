// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de program repository.
import { Program } from './program.entity';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';
import { ProgramView } from '../application/program.view';


export abstract class ProgramRepository {
  // Cria ou converte create para o formato esperado.
  abstract create(program: Program): Promise<ProgramView>;
  // Busca e retorna find By Id para uso pela aplicacao.
  abstract findById(id: number): Promise<ProgramView | null>;
  // Busca e retorna find Aggregate By Id para uso pela aplicacao.
  abstract findAggregateById(id: number): Promise<Program | null>;
  // Busca e retorna find By Player Token Hash para uso pela aplicacao.
  abstract findByPlayerTokenHash(hash: string): Promise<ProgramView | null>;
  // Lista ou organiza list para uso pela aplicacao.
  abstract list(pagination: Pagination): Promise<PaginatedItems<ProgramView>>;
  // Persiste save no armazenamento apropriado.
  abstract save(program: Program): Promise<ProgramView>;
  // Implementa a operacao add Publications da classe ProgramRepository.
  abstract addPublications(programId: number, publicationIds: number[]): Promise<ProgramView>;
  // Implementa a operacao ensure Publication da classe ProgramRepository.
  abstract ensurePublication(programId: number, publicationId: number): Promise<void>;
  // Remove remove Entry de acordo com as regras da aplicacao.
  abstract removeEntry(programId: number, entryId: number): Promise<ProgramView>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
