// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Reúne operações de apresentação de calendar-view usadas pelas páginas e componentes do frontend.
import { ScheduleEntry } from '@domain/schedule/schedule.entity';
import { toMinutes } from '@domain/schedule/schedule.rules';

// 𓆟 Agrupa as entradas de programação para apresentá-las na visualização do calendário. 𓆟
export function groupScheduleEntries(entries: ScheduleEntry[]): Map<string, ScheduleEntry[]> {
  const grouped = new Map<string, ScheduleEntry[]>();
  for (const entry of entries) {
    const dateEntries = grouped.get(entry.date) ?? [];
    dateEntries.push(entry);
    grouped.set(entry.date, dateEntries);
  }
  for (const dateEntries of grouped.values()) {
    dateEntries.sort((a, b) => a.startTime.localeCompare(b.startTime));
  }
  return grouped;
}

// 𓆟 Calcula a posição horizontal do horário na linha do tempo. 𓆟
export function timelineLeft(entry: ScheduleEntry): number {
  return Math.max(0, Math.min(100, toMinutes(entry.startTime) / 1440 * 100));
}

// 𓆟 Calcula a largura do intervalo de tempo na linha do tempo. 𓆟
export function timelineWidth(entry: ScheduleEntry): number {
  const left = timelineLeft(entry);
  return Math.max(0, Math.min(100 - left, (toMinutes(entry.endTime) - toMinutes(entry.startTime)) / 1440 * 100));
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
