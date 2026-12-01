// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o objeto de valor email vo e suas validacoes.
import { ValidationError } from '../../../shared/domain/errors';

export const MAX_EMAIL_LENGTH = 190;

/** ☆ ★ ✮ Value Object: não tem identidade, é definido pelo valor e é sempre válido depois de criado. ☆ ★ ✮ */
export class Email {
  // Inicializa a classe Email e suas dependencias.
  private constructor(readonly value: string) {}

  // Cria ou converte create para o formato esperado.
  static create(raw: string): Email {
    const value = (raw ?? '').trim().toLowerCase();
    if (value.length > MAX_EMAIL_LENGTH || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new ValidationError('E-mail inválido.');
    }
    return new Email(value);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
