// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os modelos de apresentacao de schedule entry view.
import { formatHHmm } from '../../../shared/domain/time-format';
import { ScheduleEntry } from '../domain/schedule-entry.entity';

export interface ScheduleEntryView {
  id: number;
  publicationId: number;
  programId: number | null;
  date: string;
  startTime: string;
  endTime: string;
  turnSeconds: number;
}

export interface ScheduleListEntryView extends ScheduleEntryView {
  startMinute: number;
  endMinute: number;
  title: string;
}

// Cria ou converte to Schedule Entry View para o formato esperado.
export function toScheduleEntryView(e: ScheduleEntry): ScheduleEntryView {
  return {
    id: e.id as number,
    publicationId: e.publicationId,
    programId: e.programId,
    date: e.date.value,
    startTime: formatHHmm(e.window.startMinute),
    endTime: formatHHmm(e.window.endMinute),
    turnSeconds: e.turnSeconds,
  };
}

// Cria ou converte to Schedule List Entry View para o formato esperado.
export function toScheduleListEntryView(e: ScheduleEntry, title: string): ScheduleListEntryView {
  return {
    ...toScheduleEntryView(e),
    startMinute: e.window.startMinute,
    endMinute: e.window.endMinute,
    title,
  };
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
