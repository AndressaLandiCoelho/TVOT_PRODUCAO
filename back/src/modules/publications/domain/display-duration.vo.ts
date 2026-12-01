// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o objeto de valor display duration vo e suas validacoes.
import { ValidationError } from '../../../shared/domain/errors';
import { SECONDS_PER_HOUR } from '../../../shared/domain/time-units';

export const MIN_DISPLAY_SECONDS = 1;
export const MAX_DISPLAY_SECONDS = SECONDS_PER_HOUR;

/** ☆ ★ ✮ Value Object: duração de exibição em segundos inteiros, limitada a uma hora. ☆ ★ ✮ */
export class DisplayDuration {
  static readonly MIN = MIN_DISPLAY_SECONDS;
  static readonly MAX = MAX_DISPLAY_SECONDS;

  // Inicializa a classe DisplayDuration e suas dependencias.
  private constructor(readonly seconds: number) {}

  // Cria ou converte create para o formato esperado.
  static create(seconds: number): DisplayDuration {
    if (!Number.isInteger(seconds) || seconds < DisplayDuration.MIN || seconds > DisplayDuration.MAX) {
      throw new ValidationError(
        `A duração deve ser um número inteiro de segundos entre ${DisplayDuration.MIN} e ${DisplayDuration.MAX}.`,
      );
    }
    return new DisplayDuration(seconds);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
