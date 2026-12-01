// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de user repository.
import { User } from './user.entity';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';

export interface AdminMutationSession {
  // Persiste save no armazenamento apropriado.
  save(user: User): Promise<User>;
  // Busca e retorna find By Id para uso pela aplicacao.
  findById(id: number): Promise<User | null>;
  // Implementa a operacao count Active Admins da classe AdminMutationSession.
  countActiveAdmins(): Promise<number>;
}

export abstract class UserRepository {
  // Persiste save no armazenamento apropriado.
  abstract save(user: User): Promise<User>;
  // Busca e retorna find By Id para uso pela aplicacao.
  abstract findById(id: number): Promise<User | null>;
  // Busca e retorna find By Email para uso pela aplicacao.
  abstract findByEmail(email: string): Promise<User | null>;
  // Lista ou organiza list para uso pela aplicacao.
  abstract list(pagination: Pagination): Promise<PaginatedItems<User>>;
  // Implementa a operacao with Admin Mutation da classe UserRepository.
  abstract withAdminMutation<T>(operation: (session: AdminMutationSession) => Promise<T>): Promise<T>;
  // Atualiza update Password Hash conforme os dados recebidos.
  abstract updatePasswordHash(id: number, passwordHash: string): Promise<void>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
