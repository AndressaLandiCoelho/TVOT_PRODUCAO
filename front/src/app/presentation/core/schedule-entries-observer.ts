// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Reúne operações de apresentação de schedule-entries-observer usadas pelas páginas e componentes do frontend.
import type { PartialObserver } from 'rxjs';
import { ScheduleEntriesError, ScheduleEntriesEvent } from '@application/schedule/schedule-entries.usecase';

type ScheduleProgressEvent = Extract<ScheduleEntriesEvent, { type: 'progress' }>;

export interface ScheduleEntriesHandlers {
  // 𓆟 Notifica o início do processamento e informa a quantidade total de itens. 𓆟
  started?(total: number): void;
  // 𓆟 Recebe e propaga o progresso do processamento das entradas agendadas. 𓆟
  progress(event: ScheduleProgressEvent): void;
  // 𓆟 Agenda erro. 𓆟
  scheduleError(error: ScheduleEntriesError): void;
  // 𓆟 Notifica a ocorrência de erro durante o processamento. 𓆟
  error(error: unknown): void;
  // 𓆟 Notifica que o processamento de todos os itens foi concluído. 𓆟
  complete(): void;
}

// 𓆟 Agenda itens observer. 𓆟
export function scheduleEntriesObserver(handlers: ScheduleEntriesHandlers): PartialObserver<ScheduleEntriesEvent> {
  return {
    next: event => {
      if (event.type === 'started') {
        handlers.started?.(event.total);
        return;
      }
      handlers.progress(event);
    },
    error: error => {
      if (error instanceof ScheduleEntriesError) handlers.scheduleError(error);
      else handlers.error(error);
    },
    complete: handlers.complete,
  };
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
