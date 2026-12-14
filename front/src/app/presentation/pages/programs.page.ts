// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a lógica da página programas, coordenando os dados e as ações da interface.
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  DeleteProgramUseCase, GenerateProgramPlayerTokenUseCase, ListProgramsUseCase, RemoveProgramEntryUseCase, UpdateProgramUseCase,
} from '@application/program/program.usecases';
import {
  ListExpiredProgramPublicationsUseCase, ListScheduleUseCase, UpdateScheduleEntryUseCase,
} from '@application/schedule/schedule.usecases';
import { Publication } from '@domain/publication/publication.entity';
import { Program } from '@domain/program/program.entity';
import { ScheduleEntry } from '@domain/schedule/schedule.entity';
import { currentBusinessDate, currentBusinessTime, toMinutes } from '@domain/schedule/schedule.rules';
import { errorMessage } from '@presentation/core/error-message';
import { formatDate } from '@presentation/core/format';
import { AuthState } from '@presentation/core/auth.state';
import { ToastService } from '@presentation/core/toast.service';
import { IconComponent } from '@presentation/ui/shared/icon.component';
import { CalendarEntryDialogComponent, type CalendarEntryForm } from '@presentation/ui/calendar/calendar-entry-dialog.component';
import { ProgramPreviewComponent } from '@presentation/ui/program/program-preview.component';
import type { ProgramPreviewItem } from '@presentation/models/program-preview-item';
import { ProgramBrowserComponent } from '@presentation/ui/program/program-browser.component';
import { ProgramConnectionPanelComponent } from '@presentation/ui/program/program-connection-panel.component';
import { ProgramSequenceComponent } from '@presentation/ui/program/program-sequence.component';
import { AddContentDialogComponent } from '@presentation/ui/publication/add-content-dialog.component';
import { ProgramDialogsComponent } from '@presentation/ui/program/program-dialogs.component';
import {
  copyProgramPlayerUrl, nextProgramScheduleLabel,
  programPreviewItem, upcomingProgramSchedules,
} from './program-page.helpers';
import { calendarEntryForm, calendarEntryValidationError, emptyCalendarEntryForm } from './calendar.page.helpers';
import { ProgramScheduleState } from './program-schedule-state';

@Component({
  selector: 'app-programs',
  imports: [IconComponent, CalendarEntryDialogComponent, ProgramPreviewComponent, ProgramBrowserComponent, ProgramConnectionPanelComponent, ProgramSequenceComponent, AddContentDialogComponent, ProgramDialogsComponent],
  templateUrl: './programs.page.html',
})
export class ProgramsPage implements OnInit, OnDestroy {
  readonly auth = inject(AuthState);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly listProgramsUseCase = inject(ListProgramsUseCase);
  private readonly updateProgramUseCase = inject(UpdateProgramUseCase);
  private readonly deleteProgramUseCase = inject(DeleteProgramUseCase);
  private readonly listExpiredProgramPublicationsUseCase = inject(ListExpiredProgramPublicationsUseCase);
  private readonly listScheduleUseCase = inject(ListScheduleUseCase);
  private readonly updateScheduleEntryUseCase = inject(UpdateScheduleEntryUseCase);
  private readonly removeProgramEntryUseCase = inject(RemoveProgramEntryUseCase);
  private readonly generatePlayerTokenUseCase = inject(GenerateProgramPlayerTokenUseCase);
  private readonly toastService = inject(ToastService);
  readonly formatDate = formatDate;
  private readonly scheduleState = new ProgramScheduleState(
    this.listExpiredProgramPublicationsUseCase, this.listScheduleUseCase,
  );

  programs = signal<Program[]>([]);
  selected = signal<Program | null>(null);
  modal = signal(false);
  previewOpen = signal(false);
  previewEntry = signal<Program['entries'][number] | null>(null);
  editingSchedule = signal<ScheduleEntry | null>(null);
  editingPublication = computed<Publication | null>(() => {
    const schedule = this.editingSchedule();
    const entry = this.selected()?.entries.find(item => item.publicationId === schedule?.publicationId);
    if (!schedule || !entry) return null;
    return {
      id: entry.publicationId,
      title: entry.publicationTitle,
      content: entry.publicationContent,
      type: entry.publicationType,
      status: entry.publicationStatus,
      displaySeconds: entry.displaySeconds,
      originalDurationSeconds: entry.originalDurationSeconds,
      linkUrl: entry.linkUrl,
      mediaId: entry.mediaFileId,
    };
  });
  scheduleEditForm = signal<CalendarEntryForm>(emptyCalendarEntryForm(null));
  scheduleEditError = signal('');
  scheduleEditSaving = signal(false);
  today = currentBusinessDate();
  currentBusinessTime = signal(currentBusinessTime());
  generatingToken = signal(false);
  copiedProgramId = signal<number | null>(null);
  error = signal('');
  pendingEntryRemoval = signal<{ program: Program; entry: Program['entries'][number] } | null>(null);
  entryRemovalError = signal('');
  deletingEntry = signal(false);
  pendingDeletion = signal<Program | null>(null);
  deleteError = signal('');
  deleting = signal(false);
  private readonly copiedLinkTimer: { value: ReturnType<typeof setTimeout> | null } = { value: null };
  readonly programSchedules = this.scheduleState.programSchedules;
  readonly emptyScheduleEntries: ScheduleEntry[] = [];
  readonly expiredPublicationIds = this.scheduleState.expiredPublicationIds;
  readonly expiredPublicationError = this.scheduleState.expiredPublicationError;
  readonly programScheduleLoading = this.scheduleState.programScheduleLoading;
  readonly programScheduleError = this.scheduleState.programScheduleError;
  private scheduleStatusTimer: ReturnType<typeof setInterval> | null = null;
  upcomingSchedules = computed(() =>
    upcomingProgramSchedules(this.programSchedules(), this.today, this.currentBusinessTime()));
  readonly nextScheduleByPublicationId = computed(() => {
    const schedules = new Map<number, ScheduleEntry>();
    for (const schedule of this.upcomingSchedules()) {
      if (!schedules.has(schedule.publicationId)) schedules.set(schedule.publicationId, schedule);
    }
    return schedules;
  });
  nextScheduleFor = (publicationId: number): ScheduleEntry | undefined =>
    this.nextScheduleByPublicationId().get(publicationId);
  scheduleLabelFor = (schedule: ScheduleEntry | undefined): string =>
    nextProgramScheduleLabel(schedule, this.formatDate);
  previewItems = computed<ProgramPreviewItem[]>(() => (this.selected()?.entries ?? []).flatMap(entry => {
    const schedule = this.nextScheduleFor(entry.publicationId);
    return schedule ? [programPreviewItem(entry, schedule, this.formatDate)] : [];
  }));
  readonly scheduleEditPrograms = computed(() => {
    const programId = this.editingSchedule()?.programId;
    const program = this.programs().find(item => item.id === programId);
    return program ? [program] : [];
  });
  readonly scheduleEditPublications = computed(() => {
    const publication = this.editingPublication();
    return publication ? [publication] : [];
  });
  playerToken = signal<string | null>(null);
  // 𓆟 Inicializa o componente e prepara os dados necessários para a tela. 𓆟
  ngOnInit(): void {
    this.load();
    this.scheduleStatusTimer = setInterval(() => {
      this.today = currentBusinessDate();
      this.currentBusinessTime.set(currentBusinessTime());
      const selected = this.selected();
      if (selected) this.scheduleState.refreshExpiredPublications(selected.id);
    }, 60_000);
  }

  // 𓆟 Libera recursos e encerra inscrições quando o componente é destruído. 𓆟
  ngOnDestroy(): void {
    if (this.scheduleStatusTimer) clearInterval(this.scheduleStatusTimer);
  }

  // 𓆟 Carrega valor correspondente. 𓆟
  load(): void {
    this.listProgramsUseCase.execute().subscribe({
      next: programs => {
        const ownerId = this.auth.user()?.id;
        const ownedPrograms = programs.filter(program => program.createdById === ownerId);
        this.programs.set(ownedPrograms);
        const requestedProgramId = Number(this.route.snapshot.queryParamMap.get('programId'));
        const selected = this.selected();
        let target = ownedPrograms.find(program => program.id === requestedProgramId);
        if (!target && selected) {
          target = ownedPrograms.find(program => program.id === selected.id);
        }
        this.selected.set(target ?? null);
        if (target) {
          this.playerToken.set(this.auth.getProgramPlayerToken(target.id));
          this.loadProgramSchedule(target.id);
        }
        else {
          this.playerToken.set(null);
          this.scheduleState.clear();
        }
      },
      error: error => this.error.set(errorMessage(error)),
    });
  }

  // 𓆟 Seleciona valor correspondente. 𓆟
  select(program: Program): void {
    this.selected.set(program);
    this.playerToken.set(this.auth.getProgramPlayerToken(program.id));
    this.loadProgramSchedule(program.id);
    if (this.route.snapshot.queryParamMap.has('programId')) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { programId: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }
  editSchedule(schedule: ScheduleEntry): void {
    const program = this.selected();
    const entry = program?.entries.find(item => item.publicationId === schedule.publicationId);
    if (!program || !entry || schedule.programId !== program.id) {
      this.error.set('Não foi possível localizar o conteúdo para editar este agendamento.');
      return;
    }

    this.error.set('');
    this.scheduleEditError.set('');
    this.editingSchedule.set(schedule);
    this.scheduleEditForm.set(calendarEntryForm(schedule));
  }

  closeScheduleEdit(): void {
    if (this.scheduleEditSaving()) return;
    this.editingSchedule.set(null);
    this.scheduleEditError.set('');
  }

  saveScheduleEdit(): void {
    const schedule = this.editingSchedule();
    const program = this.selected();
    if (!schedule || !program || this.scheduleEditSaving()) return;

    const form = this.scheduleEditForm();
    const validationError = calendarEntryValidationError(schedule.date, form);
    if (validationError) {
      this.scheduleEditError.set(validationError);
      return;
    }
    if (form.programId !== program.id) {
      this.scheduleEditError.set('Selecione a programação atual antes de salvar.');
      return;
    }

    this.scheduleEditError.set('');
    this.scheduleEditSaving.set(true);
    this.updateScheduleEntryUseCase.execute(schedule.id, {
      programId: form.programId,
      startTime: form.startTime,
      endTime: form.endTime,
      turnSeconds: form.turnSeconds ?? undefined,
    }).subscribe({
      next: () => {
        this.scheduleEditSaving.set(false);
        this.closeScheduleEdit();
        this.loadProgramSchedule(program.id);
        this.toastService.show('Agendamento atualizado');
      },
      error: error => {
        this.scheduleEditSaving.set(false);
        this.scheduleEditError.set(errorMessage(error));
      },
    });
  }

  readonly scheduleTitleFor = (entry: ScheduleEntry): string =>
    this.editingPublication()?.title ?? `Conteúdo ${entry.publicationId}`;
  readonly scheduleProgramNameFor = (programId: number | null): string =>
    this.programs().find(program => program.id === programId)?.name ?? 'Sem programação';
  readonly schedulePublicationTitle = (publicationId: number | null): string => {
    const publication = this.editingPublication();
    return publication?.id === publicationId ? publication.title : 'Conteúdo selecionado';
  };
  readonly schedulePublicationOf = (publicationId: number): Publication | undefined => {
    const publication = this.editingPublication();
    return publication?.id === publicationId ? publication : undefined;
  };
  readonly canRemoveScheduleEntry = (entry: ScheduleEntry): boolean => {
    const now = new Date();
    const today = currentBusinessDate(now);
    if (entry.date < today) return false;
    if (entry.date > today) return true;
    return toMinutes(entry.endTime) > toMinutes(currentBusinessTime(now));
  };
  // 𓆟 Verifica se todos itens expirado. 𓆟
  allEntriesExpired(program: Program): boolean { return this.scheduleState.allEntriesExpired(program); }
  // 𓆟 Monta o endereço público do player a partir do token do programa. 𓆟
  playerUrl(token: string): string { return `${location.origin}/player/${token}`; }

  // 𓆟 Abre create. 𓆟
  openCreate(): void {
    this.router.navigate(['/programacao/nova']);
  }

  // 𓆟 Abre add itens. 𓆟
  openAddEntries(): void {
    this.error.set('');
    this.modal.set(true);
  }

  // 𓆟 Alterna valor correspondente. 𓆟
  toggle(program: Program): void {
    this.updateProgramUseCase.execute(program.id, { active: !program.active }).subscribe({
      next: updated => {
        this.selected.set(updated);
        if (updated.active) this.toastService.show('Programação ativada');
        else this.toastService.show('Programação pausada');
        this.load();
      },
      error: error => this.error.set(errorMessage(error)),
    });
  }

  // 𓆟 Atualiza selecionado programa. 𓆟
  updateSelectedProgram(program: Program): void {
    this.selected.set(program);
    this.programs.update(programs => programs.map(item => {
      if (item.id === program.id) return program;
      return item;
    }));
  }

  // 𓆟 Solicita remove item. 𓆟
  requestRemoveEntry(program: Program, entry: Program['entries'][number]): void {
    this.entryRemovalError.set('');
    this.pendingEntryRemoval.set({ program, entry });
  }

  // 𓆟 Fecha item removal. 𓆟
  closeEntryRemoval(): void {
    if (this.deletingEntry()) return;
    this.pendingEntryRemoval.set(null);
    this.entryRemovalError.set('');
  }

  // 𓆟 Confirma item removal. 𓆟
  confirmEntryRemoval(): void {
    const pending = this.pendingEntryRemoval();
    if (!pending) return;
    this.deletingEntry.set(true);
    this.entryRemovalError.set('');
    this.removeProgramEntryUseCase.execute(pending.program.id, pending.entry.id).subscribe({
      next: updated => {
        this.deletingEntry.set(false);
        this.pendingEntryRemoval.set(null);
        this.selected.set(updated);
        this.load();
        this.toastService.show('Conteúdo removido da programação');
      },
      error: error => {
        this.deletingEntry.set(false);
        this.entryRemovalError.set(errorMessage(error));
      },
    });
  }

  // 𓆟 Solicita delete. 𓆟
  requestDelete(program: Program): void {
    this.deleteError.set('');
    this.pendingDeletion.set(program);
  }

  // 𓆟 Fecha delete confirmation. 𓆟
  closeDeleteConfirmation(): void {
    if (this.deleting()) return;
    this.pendingDeletion.set(null);
    this.deleteError.set('');
  }

  // 𓆟 Confirma delete. 𓆟
  confirmDelete(program: Program): void {
    this.deleting.set(true);
    this.deleteError.set('');
    this.deleteProgramUseCase.execute(program.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.pendingDeletion.set(null);
        this.selected.set(null);
        this.load();
        this.toastService.show('Programação excluída');
      },
      error: error => {
        this.deleting.set(false);
        this.deleteError.set(errorMessage(error));
      },
    });
  }

  // 𓆟 Gera player token. 𓆟
  generatePlayerToken(programId: number): void {
    const program = this.selected();
    if (!program || program.id !== programId) return;
    const renewing = !!this.auth.getProgramPlayerToken(programId);
    this.generatingToken.set(true);
    this.generatePlayerTokenUseCase.execute(programId).subscribe({
      next: token => {
        this.generatingToken.set(false);
        this.auth.setProgramPlayerToken(programId, token);
        this.playerToken.set(token);
        if (renewing) this.toastService.show('Link desta programação renovado. As outras programações não foram alteradas.');
        else this.toastService.show('Link gerado somente para esta programação.');
      },
      error: error => { this.generatingToken.set(false); this.error.set(errorMessage(error)); },
    });
  }

  // 𓆟 Carrega programa agendamento. 𓆟
  loadProgramSchedule(programId: number): void {
    this.currentBusinessTime.set(currentBusinessTime());
    this.scheduleState.load(programId, this.today);
  }

  refreshExpiredPublications(programId: number): void {
    this.scheduleState.refreshExpiredPublications(programId);
  }

  // 𓆟 Copia para a área de transferência o endereço do player do programa. 𓆟
  copyPlayerUrl(programId: number): void {
    const token = this.auth.getProgramPlayerToken(programId);
    if (!token) return;
    copyProgramPlayerUrl(token, programId, this.copiedProgramId, this.copiedLinkTimer,
      message => this.toastService.show(message), message => this.error.set(message));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
