// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa a lógica da página program-page, coordenando os dados e as ações da interface. 𓆟
import { displayDurationSeconds } from '@domain/publication/publication.entity';
import { Program } from '@domain/program/program.entity';
import { ScheduleEntry } from '@domain/schedule/schedule.entity';
import { formatDate as formatDateValue } from '@presentation/core/format';
import { ProgramPreviewItem } from '@presentation/models/program-preview-item';

type ProgramEntry = Program['entries'][number];
type DateFormatter = typeof formatDateValue;

// 𓆟 Obtém a duração da entrada do programa considerando o conteúdo associado. 𓆟
export function programEntryDuration(entry: ProgramEntry): number {
  return displayDurationSeconds(entry.publicationType, entry.displaySeconds, entry.originalDurationSeconds);
}

// 𓆟 Filtra as próximas datas de agendamento do programa. 𓆟
export function upcomingProgramSchedules(entries: ScheduleEntry[], today: string, time: string): ScheduleEntry[] {
  return entries
    .filter(entry => entry.date > today || (entry.date === today && entry.endTime > time))
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}

// 𓆟 Encontra o próximo agendamento correspondente à publicação informada. 𓆟
export function nextProgramSchedule(
  schedules: ScheduleEntry[],
  publicationId: number,
): ScheduleEntry | undefined {
  return schedules.find(entry => entry.publicationId === publicationId);
}

// 𓆟 Formata os detalhes do próximo agendamento para exibição. 𓆟
export function nextProgramScheduleLabel(
  schedule: ScheduleEntry | undefined,
  formatDate: DateFormatter,
): string {
  if (!schedule) return '';
  return `Próxima exibição: ${formatDate(schedule.date)} · ${schedule.startTime}–${schedule.endTime}`;
}

// 𓆟 Monta a representação de uma entrada para a pré-visualização do programa. 𓆟
export function programPreviewItem(
  entry: ProgramEntry,
  schedule: ScheduleEntry | undefined,
  formatDate: DateFormatter,
): ProgramPreviewItem {
  const duration = programEntryDuration(entry);
  let seconds = duration;
  let scheduleLabel: string | undefined;
  if (schedule) {
    seconds = Math.min(duration, schedule.turnSeconds ?? duration);
    scheduleLabel = `${formatDate(schedule.date)} · ${schedule.startTime}–${schedule.endTime}`;
  }
  return {
    title: entry.publicationTitle,
    type: entry.publicationType,
    content: entry.publicationContent,
    mediaId: entry.mediaFileId,
    linkUrl: entry.linkUrl,
    seconds,
    schedule: scheduleLabel,
  };
}

// 𓆟 Copia para a área de transferência o endereço público do player. 𓆟
export function copyProgramPlayerUrl(
  token: string,
  programId: number,
  // 𓆟 Define a interface usada para registrar e consultar o programa cujo link foi copiado. 𓆟
  copiedProgramId: {
    // 𓆟 Atualiza o identificador do programa cujo link foi copiado, ou limpa o valor atual. 𓆟
    set(value: number | null): void;
    // 𓆟 Retorna o identificador do programa cujo link foi copiado. 𓆟
    (): number | null;
  },
  currentTimer: { value: ReturnType<typeof setTimeout> | null },
  showToast: (message: string) => void,
  setError: (message: string) => void,
): void {
  navigator.clipboard.writeText(`${location.origin}/player/${token}`).then(
    () => {
      copiedProgramId.set(programId);
      if (currentTimer.value) clearTimeout(currentTimer.value);
      currentTimer.value = setTimeout(() => {
        if (copiedProgramId() === programId) copiedProgramId.set(null);
        currentTimer.value = null;
      }, 2000);
      showToast('Link copiado');
    },
    () => setError('Não foi possível copiar o link. Selecione e copie o endereço manualmente.'),
  );
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
