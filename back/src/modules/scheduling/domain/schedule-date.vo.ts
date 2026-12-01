// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o objeto de valor schedule date vo e suas validacoes.
import { ValidationError } from '../../../shared/domain/errors';
import { ISO_DATE_PATTERN } from '../../../shared/domain/date-pattern';

/** ☆ ★ ✮ Value Object: data de calendário (YYYY-MM-DD), sem horário e sem fuso. ☆ ★ ✮ */
export class ScheduleDate {
  // Inicializa a classe ScheduleDate e suas dependencias.
  private constructor(readonly value: string) {}

  // Cria ou converte create para o formato esperado.
  static create(raw: string): ScheduleDate {
    if (typeof raw !== 'string' || !ISO_DATE_PATTERN.test(raw)) {
      throw new ValidationError('Data inválida. Use o formato YYYY-MM-DD.');
    }
    const parsed = new Date(`${raw}T00:00:00Z`);
    // ☆ ★ ✮ O round-trip pega datas impossíveis como 2026-02-31. ☆ ★ ✮
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== raw) {
      throw new ValidationError('Data inexistente no calendário.');
    }
    return new ScheduleDate(raw);
  }

  // Verifica a condicao de is Before e aplica as validacoes necessarias.
  isBefore(otherIsoDate: string): boolean {
    return this.value < otherIsoDate; // YYYY-MM-DD ordena corretamente como texto
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
