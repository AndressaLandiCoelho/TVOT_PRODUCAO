// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o componente publication-grid, incluindo o estado e as interações de sua interface.
import { Component, HostListener, input, output, signal } from '@angular/core';
import { isPublicationPublished, Publication, PublicationContentStatus, publicationContentStatus } from '@domain/publication/publication.entity';
import { typeLabel } from '@presentation/core/format';
import { IconComponent } from '../shared/icon.component';
import { SecureMediaComponent } from '../shared/secure-media.component';

const contentStatusLabels: Record<PublicationContentStatus, string> = {
  DRAFT: 'Rascunho',
  LIVE: 'No ar',
  EXPIRED: 'Expirado',
  SCHEDULED: 'Agendado',
};

@Component({
  selector: 'app-publication-grid',
  imports: [IconComponent, SecureMediaComponent],
  template: `
    <section class="photo-grid" [style.grid-template-columns]="'repeat(' + columns() + ', minmax(0, 1fr))'" [style.--publication-grid-rows]="rowCount()">
      @for (p of publications(); track p.id) {
        <article class="tile" [class.media-pending]="requiresLoadedMedia(p) && !loadedMediaIds().has(p.id)">
          <div class="tile-toolbar">
            <span class="tile-format"><app-icon [name]="formatIcon(p.type)" [size]="14"/>{{ label(p.type) }}</span>
            <button type="button" class="tile-menu-trigger" aria-label="Mais opções do conteúdo" aria-haspopup="menu" [attr.aria-expanded]="openActionsId() === p.id" (click)="toggleActions(p.id, $event)">
              <app-icon name="more" [size]="18"/>
            </button>
            @if (openActionsId() === p.id) {
              <div class="tile-menu" role="menu" (click)="$event.stopPropagation()">
                <button type="button" role="menuitem" (click)="openActionsId.set(null); editRequested.emit(p)"><app-icon name="edit" [size]="15"/> Editar</button>
                <button type="button" role="menuitem" (click)="openActionsId.set(null); publishToggleRequested.emit(p)">
                  @if (isPublished(p)) { <app-icon name="pause" [size]="15"/> Pausar }
                  @else { <app-icon name="play" [size]="15"/> Publicar }
                </button>
                <button type="button" role="menuitem" class="danger" (click)="openActionsId.set(null); deleteRequested.emit(p)"><app-icon name="trash" [size]="15"/> Excluir</button>
              </div>
            }
          </div>
          <div class="tile-media">
            @if (p.type === 'MESSAGE') {
              <div class="tile-message-preview"><strong>{{ p.title }}</strong><p>{{ p.content }}</p></div>
            } @else {
              <app-secure-media [mediaId]="p.mediaId" [type]="p.type" (mediaLoaded)="markMediaLoaded(p.id)"/>
            }
          </div>
          <div class="tile-info">
            <div class="tile-copy">
              <strong class="title" [title]="p.title">{{ p.title }}</strong>
              <small class="tile-author">Por {{ p.createdByName || 'autor não informado' }}</small>
            </div>
          </div>
          <div class="tile-meta">
            <small class="tile-format-duration">{{ durationLabel(p) }}</small>
            <span class="status" [class.live]="isPublished(p)">{{ contentStatusLabel(p) }}</span>
          </div>
          <div class="tile-attribution" [title]="programNamesTooltip(p)">
            <app-icon name="layers" [size]="12"/>
            <small>{{ programUsage(p) }}</small>
          </div>
        </article>
      } @empty {
        <div class="empty wide">
          <p>@if (search()) { Nenhum resultado. Ajuste a busca ou os filtros. } @else { Biblioteca vazia. }</p>
          <button class="btn primary" type="button" (click)="createRequested.emit()">Novo conteúdo</button>
        </div>
      }
    </section>
  `,
})
export class PublicationGridComponent {
  publications = input.required<Publication[]>();
  columns = input.required<number>();
  rowCount = input.required<number>();
  search = input('');

  editRequested = output<Publication>();
  publishToggleRequested = output<Publication>();
  deleteRequested = output<Publication>();
  createRequested = output<void>();

  openActionsId = signal<number | null>(null);
  loadedMediaIds = signal<Set<number>>(new Set());

  // 𓆟 Verifica se é necessário loaded mídia. 𓆟
  requiresLoadedMedia(publication: Publication): boolean {
    return publication.mediaId != null && ['IMAGE', 'VIDEO'].includes(publication.type);
  }

  // 𓆟 Marca mídia loaded. 𓆟
  markMediaLoaded(id: number): void {
    this.loadedMediaIds.update(ids => new Set(ids).add(id));
  }

  // 𓆟 Fecha actions. 𓆟
  @HostListener('document:click')
  closeActions(): void { this.openActionsId.set(null); }

  // 𓆟 Fecha actions on escape. 𓆟
  @HostListener('document:keydown.escape')
  closeActionsOnEscape(): void { this.openActionsId.set(null); }

  // 𓆟 Alterna actions. 𓆟
  toggleActions(id: number, event: MouseEvent): void {
    event.stopPropagation();
    this.openActionsId.update(current => {
      if (current === id) return null;
      return id;
    });
  }

  // 𓆟 Obtém o rótulo correspondente ao tipo de conteúdo. 𓆟
  label(type: string): string { return typeLabel[type] ?? type; }
  // 𓆟 Formata ícone. 𓆟
  formatIcon(type: string): string {
    if (type === 'MESSAGE') return 'info';
    if (type === 'LINK') return 'link';
    if (type === 'VIDEO') return 'video';
    return 'image';
  }
  // 𓆟 Formata a duração da publicação para exibição. 𓆟
  durationLabel(publication: Publication): string {
    if (publication.type === 'MESSAGE') return 'Fixa durante o horário agendado';
    return `${this.label(publication.type)} · ${publication.displaySeconds ?? publication.originalDurationSeconds ?? 10} s`;
  }
  // 𓆟 Verifica se published. 𓆟
  isPublished(publication: Publication): boolean {
    return isPublicationPublished(publication.status);
  }
  // 𓆟 Monta o rótulo conteúdo estado para exibição. 𓆟
  contentStatusLabel(publication: Publication): string {
    return contentStatusLabels[publicationContentStatus(publication.status)];
  }
  // 𓆟 Monta o resumo dos programas que utilizam a publicação. 𓆟
  programUsage(publication: Publication): string {
    const names = publication.programNames ?? [];
    if (!names.length) return 'Ainda não usado em programações';
    let programLabel = 'programações';
    if (names.length === 1) programLabel = 'programação';
    return `Usado em ${names.length} ${programLabel}`;
  }
  // 𓆟 Monta a dica com os nomes dos programas que usam a publicação. 𓆟
  programNamesTooltip(publication: Publication): string {
    return (publication.programNames ?? []).join(', ') || 'Ainda não usado em programações';
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
