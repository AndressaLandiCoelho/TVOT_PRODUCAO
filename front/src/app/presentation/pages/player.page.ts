// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa a lógica da página player, coordenando os dados e as ações da interface. 𓆟
import { Component, HostListener, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { LoadPlayerPlaylistUseCase } from '@application/player/player.usecases';
import { PlayerItem, PlayerPlaylist } from '@domain/player/player.entity';
import { IconComponent } from '@presentation/ui/shared/icon.component';
import { MessageBandComponent } from '@presentation/ui/shared/message-band.component';

const DEFAULT_REFRESH_MS = 60_000;
const IDLE_RETRY_MS = 5_000;

/**
 * Player de TV: busca uma programação e reproduz seus conteúdos em sequência contínua.
 * Sem conteúdo → tela de espera.
 * Se a conexão cair, continua com a última programação carregada.
 */
@Component({
  selector: 'app-player',
  imports: [IconComponent, MessageBandComponent],
  template: `
    <div class="player">
      @if (!fullscreen()) {
        <button class="player-fullscreen" type="button" aria-label="Ativar tela cheia" (click)="enterFullscreen()">
          <app-icon name="expand" [size]="17"/> <span>Tela cheia</span>
        </button>
      }
      @if (fullscreenError()) {
        <p class="player-fullscreen-error" role="alert">{{ fullscreenError() }}</p>
      }
      <main class="player-stage" [class.player-stage--idle]="!current()">
        @for (item of currentItems(); track item.key) {
          @switch (item.type) {
            @case ('IMAGE') { <img [src]="item.mediaUrl!" [alt]="item.title" animate.enter="player-image-enter" animate.leave="player-image-leave"> }
            @case ('VIDEO') { <video [src]="item.mediaUrl!" autoplay muted playsinline></video> }
            @case ('LINK') { <iframe [src]="safe(item)" title="Conteúdo"></iframe> }
          }
        } @empty {
          @if (messages().length) {
            <div class="player-idle"><p>Mensagem fixa em exibição</p></div>
          } @else {
            <div class="player-idle">
              @if (!connected()) { <p>Não foi possível conectar ao player.</p> }
            </div>
          }
        }
      </main>
      @if (messages().length) {
        <app-message-band [messages]="messages()"/>
      } @else {
        <app-message-band class="player-clock-fixed" [clockOnly]="true"/>
      }
    </div>`,
})
export class PlayerPage implements OnInit, OnDestroy {
  token = input.required<string>();

  private usecase = inject(LoadPlayerPlaylistUseCase);
  private sanitizer = inject(DomSanitizer);

  current = signal<PlayerItem | null>(null);
  currentItems = computed(() => {
    const item = this.current();
    if (!item) return [];
    return [item];
  });
  messages = signal<PlayerItem[]>([]);
  programName = signal('');
  programActive = signal(true);
  connected = signal(false);
  lastUpdated = signal<Date | null>(null);
  fullscreen = signal(false);
  fullscreenError = signal('');
  private playlist: PlayerItem[] = [];
  private advanceTimer?: ReturnType<typeof setTimeout>;
  private refreshTimer?: ReturnType<typeof setInterval>;
  private refreshMs = DEFAULT_REFRESH_MS;

  // 𓆟 Inicializa o componente e prepara os dados necessários para a tela. 𓆟
  ngOnInit(): void {
    this.refresh();
    this.refreshTimer = setInterval(() => this.refresh(), this.refreshMs);
  }

  // 𓆟 Libera recursos e encerra inscrições quando o componente é destruído. 𓆟
  ngOnDestroy(): void {
    clearTimeout(this.advanceTimer);
    clearInterval(this.refreshTimer);
  }

  // 𓆟 Prepara a URL da mídia para uso seguro na visualização do player. 𓆟
  safe(item: PlayerItem): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(item.linkUrl ?? '');
  }

  // 𓆟 Solicita a exibição do player em tela cheia. 𓆟
  async enterFullscreen(): Promise<void> {
    this.fullscreenError.set('');
    if (!document.fullscreenEnabled || typeof document.documentElement.requestFullscreen !== 'function') {
      this.fullscreenError.set('Este navegador não permite ativar tela cheia.');
      return;
    }

    try {
      await document.documentElement.requestFullscreen();
    } catch {
      this.fullscreenError.set('Não foi possível ativar tela cheia. Tente novamente.');
    }
  }

  // 𓆟 Sincroniza o estado do player quando o modo de tela cheia muda. 𓆟
  @HostListener('document:fullscreenchange')
  onFullscreenChange(): void {
    this.fullscreen.set(!!document.fullscreenElement);
  }

  // 𓆟 Atualiza valor correspondente. 𓆟
  refresh(): void {
    this.usecase.execute(this.token()).subscribe({
      next: (result: PlayerPlaylist) => {
        this.programName.set(result.program.name);
        this.programActive.set(result.program.active);
        this.messages.set(result.items.filter(item => item.type === 'MESSAGE'));
        this.playlist = result.items.filter(item => item.type !== 'MESSAGE');
        this.connected.set(true);
        this.lastUpdated.set(new Date());
        const nextRefreshMs = Math.max(1_000, result.pollSeconds * 1000);
        if (nextRefreshMs !== this.refreshMs) {
          this.refreshMs = nextRefreshMs;
          if (this.refreshTimer) clearInterval(this.refreshTimer);
          this.refreshTimer = setInterval(() => this.refresh(), this.refreshMs);
        }
        if (!this.playlist.length) {
          this.current.set(null);
          this.advance();
        } else if (!this.current() || !result.items.some(item => item.key === this.current()?.key)) {
          this.advance();
        }
      },
      error: () => {
        this.connected.set(false);
        if (!this.playlist.length) this.current.set(null);
        this.refreshMs = IDLE_RETRY_MS;
        if (this.refreshTimer) clearInterval(this.refreshTimer);
        this.refreshTimer = setInterval(() => this.refresh(), this.refreshMs);
      },
    });
  }

  // 𓆟 Avança valor correspondente. 𓆟
  private advance(): void {
    clearTimeout(this.advanceTimer);
    if (!this.playlist.length) {
      this.current.set(null);
      this.advanceTimer = setTimeout(() => this.advance(), IDLE_RETRY_MS);
      return;
    }
    const at = this.playlist.findIndex(i => i.key === this.current()?.key);
    const next = this.playlist[(at + 1) % this.playlist.length];
    this.current.set(next);
    this.advanceTimer = setTimeout(() => this.advance(), next.seconds * 1000);
  }
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
