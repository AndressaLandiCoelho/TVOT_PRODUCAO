// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a validation exception factory.
import { ValidationError as ConstraintValidationError } from 'class-validator';
import { ValidationError } from '../domain/errors';

// Lista ou organiza collect Field Errors para uso pela aplicacao.
function collectFieldErrors(
  errors: ConstraintValidationError[],
  fields: Record<string, string>,
  parent = '',
): void {
  for (const error of errors) {
    const path = parent ? `${parent}.${error.property}` : error.property;
    const messages = Object.values(error.constraints ?? {});
    if (messages.length > 0) fields[path] = messages.join('; ');
    collectFieldErrors(error.children ?? [], fields, path);
  }
}

// Cria ou converte create Validation Exception para o formato esperado.
export function createValidationException(errors: ConstraintValidationError[]): ValidationError {
  const fields: Record<string, string> = {};
  collectFieldErrors(errors, fields);
  return new ValidationError('Um ou mais campos são inválidos.', fields);
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
