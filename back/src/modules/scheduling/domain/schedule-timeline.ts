// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a schedule timeline.
import { ScheduleEntry } from './schedule-entry.entity';

/** ☆ ★ ✮ Agendamentos ativos no instante, em ordem estável (por id). ☆ ★ ✮ */
export function activeEntriesAt(entries: ScheduleEntry[], date: string, minuteOfDay: number): ScheduleEntry[] {
  return entries
    .filter((e) => e.isActiveAt(date, minuteOfDay))
    .sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
}

/** ☆ ★ ✮
 * Próximo minuto do dia em que o conjunto de agendamentos ativos muda.
 * null = nada muda até o fim do dia.
 ☆ ★ ✮ */
export function nextBoundaryMinute(entries: ScheduleEntry[], date: string, minuteOfDay: number): number | null {
  let nextBoundary: number | null = null;
  for (const entry of entries) {
    if (entry.date.value !== date) continue;
    const startMinute = entry.window.startMinute;
    if (startMinute > minuteOfDay && (nextBoundary === null || startMinute < nextBoundary)) {
      nextBoundary = startMinute;
    }
    const endMinute = entry.window.endMinute;
    if (endMinute > minuteOfDay && (nextBoundary === null || endMinute < nextBoundary)) {
      nextBoundary = endMinute;
    }
  }
  return nextBoundary;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
