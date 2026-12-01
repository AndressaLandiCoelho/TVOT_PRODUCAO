// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o objeto de valor time window vo e suas validacoes.
import { ValidationError } from '../../../shared/domain/errors';
import { MINUTES_PER_DAY, MINUTES_PER_HOUR } from '../../../shared/domain/time-units';

/** ☆ ★ ✮ "08:30" -> 510. Aceita "24:00" (fim do dia). ☆ ★ ✮ */
export function parseHHmm(value: string, field = 'time'): number {
  if (value === '24:00') return MINUTES_PER_DAY;
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value ?? '');
  if (!m) {
    throw new ValidationError('Horário inválido. Use o formato HH:mm (ex.: 08:30).', {
      [field]: 'Use o formato HH:mm (ex.: 08:30).',
    });
  }
  return Number(m[1]) * MINUTES_PER_HOUR + Number(m[2]);
}

/** ☆ ★ ✮
 * Value Object: janela de horário dentro de UM dia, [início, fim) em minutos desde 00:00.
 * Não existe janela que atravesse a meia-noite: o usuário cria duas programações.
 ☆ ★ ✮ */
export class TimeWindow {
  // Inicializa a classe TimeWindow e suas dependencias.
  private constructor(
    readonly startMinute: number,
    readonly endMinute: number,
  ) {}

  // Cria ou converte create para o formato esperado.
  static create(startMinute: number, endMinute: number): TimeWindow {
    if (!Number.isInteger(startMinute) || startMinute < 0 || startMinute >= MINUTES_PER_DAY) {
      throw new ValidationError('Horário de início inválido.', {
        startTime: 'Deve estar dentro do mesmo dia.',
      });
    }
    if (!Number.isInteger(endMinute) || endMinute <= 0 || endMinute > MINUTES_PER_DAY) {
      throw new ValidationError('Horário de fim inválido.', {
        endTime: 'Deve estar dentro do mesmo dia.',
      });
    }
    if (startMinute >= endMinute) {
      throw new ValidationError('Janela de horário inválida: o início deve ser anterior ao fim.', {
        endTime: 'Deve ser posterior ao início.',
      });
    }
    return new TimeWindow(startMinute, endMinute);
  }

  // Implementa a operacao full Day da classe TimeWindow.
  static fullDay(): TimeWindow {
    return new TimeWindow(0, MINUTES_PER_DAY);
  }

  /** ☆ ★ ✮ Sem horários = dia inteiro. Só um dos dois = erro. ☆ ★ ✮ */
  static fromTimes(start?: string | null, end?: string | null): TimeWindow {
    const hasStart = start !== undefined && start !== null;
    const hasEnd = end !== undefined && end !== null;
    if (!hasStart && !hasEnd) return TimeWindow.fullDay();
    if (hasStart !== hasEnd) {
      const missingField = hasStart ? 'endTime' : 'startTime';
      throw new ValidationError('Informe startTime e endTime juntos (ou nenhum, para o dia inteiro).', {
        [missingField]: 'Informe este campo junto com o outro horário.',
      });
    }
    return TimeWindow.create(parseHHmm(start as string, 'startTime'), parseHHmm(end as string, 'endTime'));
  }

  /** ☆ ★ ✮ Janelas que apenas se encostam (fim de uma = início da outra) NÃO se sobrepõem. ☆ ★ ✮ */
  overlaps(other: TimeWindow): boolean {
    return this.startMinute < other.endMinute && other.startMinute < this.endMinute;
  }

  // Implementa a operacao contains da classe TimeWindow.
  contains(minute: number): boolean {
    return this.startMinute <= minute && minute < this.endMinute;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
