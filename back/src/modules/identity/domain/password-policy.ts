// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a password policy.
import { ValidationError } from '../../../shared/domain/errors';

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 72;

// ☆ ★ ✮ O limite de bytes do bcrypt impede que parte da senha seja ignorada silenciosamente. ☆ ★ ✮
export function assertStrongPassword(plain: string): void {
  if (
    typeof plain !== 'string' ||
    plain.length < MIN_PASSWORD_LENGTH ||
    plain.length > MAX_PASSWORD_LENGTH ||
    !/[A-Za-z]/.test(plain) ||
    !/\d/.test(plain)
  ) {
    throw new ValidationError(`A senha deve ter de ${MIN_PASSWORD_LENGTH} a ${MAX_PASSWORD_LENGTH} caracteres, com letras e números.`);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
