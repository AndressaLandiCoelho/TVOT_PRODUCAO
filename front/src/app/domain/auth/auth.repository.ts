// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define o contrato ou modelo AuthRepository, SessionStore, ProgramPlayerTokenStore da camada de domínio do frontend. 𓆟
import { Observable } from 'rxjs';

export abstract class AuthRepository {
  /** Autentica e devolve o token de acesso. */
  // 𓆟 Autentica as credenciais informadas e inicia uma sessão. 𓆟
  abstract login(email: string, password: string): Observable<string>;
  // 𓆟 Atualiza senha. 𓆟
  abstract changePassword(currentPassword: string, newPassword: string): Observable<void>;
}

/** Porta de armazenamento da sessão (implementada na infraestrutura). */
export abstract class SessionStore {
  // 𓆟 Obtém token. 𓆟
  abstract getToken(): string | null;
  // 𓆟 Define token. 𓆟
  abstract setToken(token: string): void;
  // 𓆟 Limpa valor correspondente. 𓆟
  abstract clear(): void;
}

export abstract class ProgramPlayerTokenStore {
  // 𓆟 Obtém valor correspondente. 𓆟
  abstract get(userId: number, programId: number): string | null;
  // 𓆟 Define valor correspondente. 𓆟
  abstract set(userId: number, programId: number, token: string): void;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
