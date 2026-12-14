// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a lógica da página calendar.page, coordenando os dados e as ações da interface.
import { ScheduleEntry } from '@domain/schedule/schedule.entity';
import { currentBusinessDate, toMinutes } from '@domain/schedule/schedule.rules';
import { CalendarEntryForm } from '@presentation/ui/calendar/calendar-entry-dialog.component';

// 𓆟 Cria os valores iniciais do formulário de entrada do calendário para a data selecionada. 𓆟
export function emptyCalendarEntryForm(selectedDate: string | null): CalendarEntryForm {
  return {
    publicationId: null,
    programId: null,
    endDate: selectedDate ?? '',
    startTime: '08:00',
    endTime: '18:00',
    turnSeconds: null,
  };
}

// 𓆟 Converte os dados de uma entrada agendada nos campos do formulário de edição. 𓆟
export function calendarEntryForm(entry: ScheduleEntry): CalendarEntryForm {
  return {
    publicationId: entry.publicationId,
    programId: entry.programId,
    endDate: entry.date,
    startTime: entry.startTime,
    endTime: entry.endTime,
    turnSeconds: entry.turnSeconds,
  };
}

// 𓆟 Valida os campos da entrada e retorna a mensagem de erro apropriada, se houver. 𓆟
export function calendarEntryValidationError(date: string, form: CalendarEntryForm): string | null {
  if (date < currentBusinessDate()) return 'Esta data já passou.';
  if (toMinutes(form.endTime) <= toMinutes(form.startTime)) {
    return 'O horário final precisa ser posterior ao horário inicial.';
  }
  return null;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
