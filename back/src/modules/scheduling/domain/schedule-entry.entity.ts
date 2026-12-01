// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Representa a entidade de dominio schedule entry entity e suas regras.
import { ConflictError, ValidationError } from '../../../shared/domain/errors';
import { SECONDS_PER_HOUR } from '../../../shared/domain/time-units';
import { ScheduleDate } from './schedule-date.vo';
import { TimeWindow } from './time-window.vo';

export interface ScheduleEntryProps {
  id: number | null;
  publicationId: number;
  programId: number | null;
  date: ScheduleDate;
  window: TimeWindow;
  /** ☆ ★ ✮ Duração do turno de exibição no calendário. ☆ ★ ✮ */
  turnSeconds: number;
  createdById: number | null;
}

export const MIN_TURN_SECONDS = 1;
export const MAX_TURN_SECONDS = SECONDS_PER_HOUR;

/** ☆ ★ ✮
 * Agendamento: publicação vinculada a uma programação, data e janela de exibição.
 ☆ ★ ✮ */
export class ScheduleEntry {
  // Inicializa a classe ScheduleEntry e suas dependencias.
  private constructor(private readonly props: ScheduleEntryProps) {}

  // Cria ou converte create para o formato esperado.
  static create(input: Omit<ScheduleEntryProps, 'id'>): ScheduleEntry {
    ScheduleEntry.assertTurnSeconds(input.turnSeconds);
    return new ScheduleEntry({ ...input, id: null });
  }

  // Implementa a operacao restore da classe ScheduleEntry.
  static restore(props: ScheduleEntryProps): ScheduleEntry {
    return new ScheduleEntry({ ...props });
  }

  // Implementa a operacao id da classe ScheduleEntry.
  get id() { return this.props.id; }
  // Implementa a operacao publication Id da classe ScheduleEntry.
  get publicationId() { return this.props.publicationId; }
  // Implementa a operacao program Id da classe ScheduleEntry.
  get programId() { return this.props.programId; }
  // Implementa a operacao date da classe ScheduleEntry.
  get date() { return this.props.date; }
  // Implementa a operacao window da classe ScheduleEntry.
  get window() { return this.props.window; }
  // Implementa a operacao turn Seconds da classe ScheduleEntry.
  get turnSeconds() { return this.props.turnSeconds; }
  // Cria ou converte created By Id para o formato esperado.
  get createdById() { return this.props.createdById; }

  // Implementa a operacao reschedule da classe ScheduleEntry.
  reschedule(changes: { date?: ScheduleDate; window?: TimeWindow; turnSeconds?: number; programId?: number }): void {
    if (changes.turnSeconds !== undefined) {
      ScheduleEntry.assertTurnSeconds(changes.turnSeconds);
      this.props.turnSeconds = changes.turnSeconds;
    }
    if (changes.date) this.props.date = changes.date;
    if (changes.window) this.props.window = changes.window;
    if (changes.programId !== undefined) this.props.programId = changes.programId;
  }

  // Verifica a condicao de is Active At e aplica as validacoes necessarias.
  isActiveAt(date: string, minuteOfDay: number): boolean {
    return this.props.date.value === date && this.props.window.contains(minuteOfDay);
  }

  /** ☆ ★ ✮ Mesma publicação, mesma data, janelas sobrepostas (ignora a si mesma). ☆ ★ ✮ */
  duplicatesPublicationOf(other: ScheduleEntry): boolean {
    return (
      (this.id === null || this.id !== other.id) &&
      this.publicationId === other.publicationId &&
      this.programId === other.programId &&
      this.date.value === other.date.value &&
      this.window.overlaps(other.window)
    );
  }

  // Verifica a condicao de assert Turn Seconds e aplica as validacoes necessarias.
  private static assertTurnSeconds(seconds: number): void {
    if (!Number.isInteger(seconds) || seconds < MIN_TURN_SECONDS || seconds > MAX_TURN_SECONDS) {
      throw new ValidationError(`turnSeconds deve ser um inteiro entre ${MIN_TURN_SECONDS} e ${MAX_TURN_SECONDS}.`);
    }
  }
}

// Verifica a condicao de assert No Duplicate Publication e aplica as validacoes necessarias.
export function assertNoDuplicatePublication(candidate: ScheduleEntry, existing: ScheduleEntry[]): void {
  if (existing.some((other) => candidate.duplicatesPublicationOf(other))) {
    throw new ConflictError(
      'Esta publicação já está programada em horário sobreposto neste dia.',
    );
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
