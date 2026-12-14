// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Exibe um cartao de publicacao nas listas do frontend.

import { Component, input } from '@angular/core';
import { PublicationType } from '@domain/publication/publication.entity';
import { programColor } from '@presentation/formatters/program-color';
import { SecureMediaComponent } from '../shared/secure-media.component';

@Component({
  selector: 'app-publication-list-card',
  imports: [SecureMediaComponent],
  template: `
    <article class="day-post-card" role="listitem">
      <span class="day-post-thumb media-thumb">
        <app-secure-media [mediaId]="mediaId()" [type]="type()"/>
      </span>
      <span class="day-post-copy">
        <span class="day-post-title-row">
          <strong>{{ title() }}</strong>
          <span class="day-post-program"><i [style.background]="programColor(programId())"></i>{{ programName() }}</span>
        </span>
        @if (detailLabel()) {
          <small class="day-post-meta">{{ detailLabel() }}</small>
        }
        @if (secondaryDetailLabel()) {
          <small class="day-post-meta">{{ secondaryDetailLabel() }}</small>
        }
      </span>
      <div class="day-post-actions">
        <ng-content select="[publication-card-action]"/>
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; width: 100%; min-width: 0; }
  `],
})
export class PublicationListCardComponent {
  readonly title = input.required<string>();
  readonly programId = input<number | null>(null);
  readonly programName = input.required<string>();
  readonly type = input.required<PublicationType>();
  readonly mediaId = input<number | null>(null);
  readonly detailLabel = input('');
  readonly secondaryDetailLabel = input('');

  readonly programColor = programColor;
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
