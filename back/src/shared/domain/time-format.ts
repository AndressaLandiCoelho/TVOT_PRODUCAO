// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a time format.
import { MINUTES_PER_HOUR } from './time-units';

// Transforma format HHmm para o formato necessario.
export function formatHHmm(minuteOfDay: number): string {
  const hours = String(Math.floor(minuteOfDay / MINUTES_PER_HOUR)).padStart(2, '0');
  const minutes = String(minuteOfDay % MINUTES_PER_HOUR).padStart(2, '0');
  return `${hours}:${minutes}`;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
