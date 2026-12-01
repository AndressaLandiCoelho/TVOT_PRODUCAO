// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a errors.
// ☆ ★ ✮ Erros de domínio/aplicação. Não conhecem HTTP: quem traduz para status é o filtro ☆ ★ ✮
// ☆ ★ ✮ de exceções (camada de apresentação). Assim o domínio fica independente do framework. ☆ ★ ✮
export abstract class DomainError extends Error {
  abstract readonly code: string;
  // Inicializa a classe DomainError e suas dependencias.
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
export class ValidationError extends DomainError {
  readonly code = 'VALIDATION_ERROR';

  // Inicializa a classe ValidationError e suas dependencias.
  constructor(message: string, readonly fields?: Record<string, string>) {
    super(message);
  }
}
export class UnauthorizedError extends DomainError {
  readonly code = 'UNAUTHORIZED';
}
export class ForbiddenError extends DomainError {
  readonly code = 'FORBIDDEN';
}
export class NotFoundError extends DomainError {
  readonly code = 'NOT_FOUND';
}
export class ConflictError extends DomainError {
  readonly code = 'CONFLICT';
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
