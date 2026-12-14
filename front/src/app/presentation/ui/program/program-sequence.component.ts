// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o componente program-sequence, incluindo o estado e as interações de sua interface.
import { Component, OnChanges, SimpleChanges, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Program } from '@domain/program/program.entity';
import { ScheduleEntry } from '@domain/schedule/schedule.entity';
import { IconComponent } from '../shared/icon.component';
import { PublicationListCardComponent } from '../publication/publication-list-card.component';

type ProgramEntry = Program['entries'][number];

@Component({
  selector: 'app-program-sequence',
  imports: [FormsModule, IconComponent, PublicationListCardComponent],
  template: `
    <section class="program-sequence" aria-label="Sequência de conteúdo">
      <label class="search-field program-sequence-search">
        <app-icon name="search" [size]="16"/>
        <input class="input" type="search" placeholder="Buscar conteúdo nesta programação" aria-label="Buscar conteúdo agendado"
          [ngModel]="search()" (ngModelChange)="search.set($event)">
      </label>
      <div class="program-sequence-list">
        @for (entry of filteredEntries(); track entry.id) {
          @let schedule = nextScheduleFor()(entry.publicationId);
          <app-publication-list-card
            [programId]="programId()"
            [programName]="programName()"
            [title]="entry.publicationTitle"
            [type]="entry.publicationType"
            [mediaId]="entry.mediaFileId"
            [detailLabel]="entry.publicationType === 'MESSAGE' ? 'Fixa durante o horário agendado' : ''"
            [secondaryDetailLabel]="scheduleLabelFor()(schedule)">
            <button publication-card-action type="button" class="icon-btn day-post-view"
              [attr.aria-label]="'Visualizar ' + entry.publicationTitle" title="Visualizar"
              (click)="previewRequested.emit(entry)">
              <app-icon name="eye" [size]="17"/>
            </button>
            @if (schedule; as nextSchedule) {
              <button publication-card-action type="button" class="icon-btn day-post-edit"
                [attr.aria-label]="'Editar agendamento de ' + entry.publicationTitle" title="Editar agendamento"
                (click)="editRequested.emit(nextSchedule)">
                <app-icon name="edit" [size]="16"/>
              </button>
            }
            <button publication-card-action type="button" class="icon-btn danger day-post-remove"
              [attr.aria-label]="'Remover ' + entry.publicationTitle + ' da programação'" title="Excluir"
              (click)="removeRequested.emit(entry)">
              <app-icon name="trash" [size]="17"/>
            </button>
          </app-publication-list-card>
        } @empty {
          @if (expiredPublicationError()) {
            <div class="program-sequence-empty" role="alert">
              <span class="empty-icon"><app-icon name="layers" [size]="22"/></span>
              <div><strong>Não foi possível verificar os conteúdos</strong><p>{{ expiredPublicationError() }}</p></div>
              <button class="link-button" type="button" (click)="refreshExpiredRequested.emit()">Tentar novamente</button>
            </div>
          } @else if (expiredPublicationIds() === null) {
            <div class="program-sequence-empty" aria-live="polite">
              <span class="empty-icon"><app-icon name="layers" [size]="22"/></span>
              <div><strong>Verificando sequência</strong><p>Aguarde enquanto confirmamos os próximos agendamentos.</p></div>
            </div>
          } @else if (search().trim()) {
            <div class="program-sequence-empty">
              <span class="empty-icon"><app-icon name="search" [size]="22"/></span>
              <div><strong>Nenhum conteúdo encontrado</strong><p>Tente outro termo de busca.</p></div>
              <button class="link-button" type="button" (click)="search.set('')">Limpar busca</button>
            </div>
          } @else if (allEntriesExpired()) {
            <div class="program-sequence-empty">
              <span class="empty-icon"><app-icon name="layers" [size]="22"/></span>
              <div><strong>Conteúdos já exibidos</strong><p>Não há novas exibições agendadas.</p></div>
            </div>
          } @else {
            <div class="program-sequence-empty">
              <span class="empty-icon"><app-icon name="layers" [size]="22"/></span>
              <div><strong>Sequência vazia</strong><p>Adicione conteúdos publicados para definir o que esta TV deve reproduzir.</p></div>
              <button class="btn primary small" type="button" (click)="addRequested.emit()"><app-icon name="plus" [size]="15"/> Adicionar conteúdo</button>
            </div>
          }
        }
      </div>
    </section>
  `,
})
export class ProgramSequenceComponent implements OnChanges {
  readonly programId = input.required<number>();
  readonly programName = input.required<string>();
  readonly entries = input.required<ProgramEntry[]>();
  readonly expiredPublicationIds = input<number[] | null>(null);
  readonly expiredPublicationError = input('');
  readonly nextScheduleFor = input.required<(publicationId: number) => ScheduleEntry | undefined>();
  readonly scheduleLabelFor = input.required<(schedule: ScheduleEntry | undefined) => string>();
  readonly allEntriesExpired = input(false);
  readonly addRequested = output<void>();
  readonly refreshExpiredRequested = output<void>();
  readonly previewRequested = output<ProgramEntry>();
  readonly editRequested = output<ScheduleEntry>();
  readonly removeRequested = output<ProgramEntry>();
  readonly search = signal('');

  // 𓆟 Atualiza o componente quando seus valores de entrada mudam. 𓆟
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['programId'] && !changes['programId'].firstChange) this.search.set('');
  }

  readonly filteredEntries = computed(() => {
    const expiredPublicationIds = this.expiredPublicationIds();
    if (expiredPublicationIds === null) return [];
    const query = this.search().trim().toLocaleLowerCase();
    const expiredIds = new Set(expiredPublicationIds);
    return this.entries()
      .filter(entry => !expiredIds.has(entry.publicationId))
      .filter(entry => !query ||
        `${entry.publicationTitle} ${entry.publicationType} ${entry.publicationContent ?? ''}`
          .toLocaleLowerCase()
          .includes(query));
  });
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
