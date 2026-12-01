// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define regras e operações de agendamento da camada de domínio do frontend. 𓆟
export interface ScheduleEntry {
  id: number;
  publicationId: number;
  programId: number | null;
  /** AAAA-MM-DD */
  date: string;
  /** HH:mm */
  startTime: string;
  /** HH:mm */
  endTime: string;
  turnSeconds: number | null;
  publicationTitle?: string;
}

export interface NewScheduleEntry {
  publicationId: number;
  programId: number;
  date: string;
  startTime: string;
  endTime: string;
  turnSeconds?: number;
}

export type ScheduleChanges = Partial<Omit<NewScheduleEntry, 'publicationId'>>;

export interface ScheduleFilter {
  date?: string;
  from?: string;
  to?: string;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
