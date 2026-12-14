// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a lógica da página player, coordenando os dados e as ações da interface.
import { Component, HostListener, OnDestroy, OnInit, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { LoadPlayerPlaylistUseCase } from '@application/player/player.usecases';
import { PlayerItem, PlayerPlaylist } from '@domain/player/player.entity';
import { IconComponent } from '@presentation/ui/shared/icon.component';
import { MessageBandComponent } from '@presentation/ui/shared/message-band.component';
import { Subscription } from 'rxjs';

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
        @for (item of renderedItems(); track item.key) {
          @switch (item.type) {
            @case ('IMAGE') { <img [src]="item.mediaUrl!" [alt]="item.title" animate.enter="player-image-enter" animate.leave="player-image-leave"> }
            @case ('VIDEO') { <video [src]="item.mediaUrl!" autoplay muted playsinline preload="auto" (ended)="onVideoEnded()" (error)="onVideoError()"></video> }
            @case ('LINK') { <iframe [class.player-link-preload]="item.key !== current()?.key" [attr.aria-hidden]="item.key !== current()?.key" [src]="safe(item)" title="Conteúdo"></iframe> }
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
        @if (imageLoadError()) {
          <p class="player-image-error" role="alert">{{ imageLoadError() }}</p>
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
  private cachedSafeLinks = new Map<string, SafeResourceUrl>();

  current = signal<PlayerItem | null>(null);
  messages = signal<PlayerItem[]>([]);
  programName = signal('');
  programActive = signal(true);
  connected = signal(false);
  imageLoadError = signal('');
  lastUpdated = signal<Date | null>(null);
  fullscreen = signal(false);
  fullscreenError = signal('');
  private playlist: PlayerItem[] = [];
  private advanceTimer?: ReturnType<typeof setTimeout>;
  private refreshTimer?: ReturnType<typeof setInterval>;
  private refreshMs = DEFAULT_REFRESH_MS;
  private advanceRequest = 0;
  private preloadedImages = new Map<string, Promise<boolean>>();
  private refreshSubscription?: Subscription;
  private refreshing = false;
  private preloadedVideoElements = new Map<string, HTMLVideoElement>();

  // 𓆟 Inicializa o componente e prepara os dados necessários para a tela. 𓆟
  ngOnInit(): void {
    this.refresh();
    this.refreshTimer = setInterval(() => this.refresh(), this.refreshMs);
  }

  // 𓆟 Libera recursos e encerra inscrições quando o componente é destruído. 𓆟
  ngOnDestroy(): void {
    clearTimeout(this.advanceTimer);
    clearInterval(this.refreshTimer);
    this.refreshSubscription?.unsubscribe();
    this.advanceRequest++;
    this.preloadedImages.clear();
    this.preloadedVideoElements.forEach(video => {
      video.removeAttribute('src');
      video.load();
    });
    this.preloadedVideoElements.clear();
  }

  onVideoEnded(): void {
    clearTimeout(this.advanceTimer);
    this.imageLoadError.set('');
    void this.advance();
  }

  onVideoError(): void {
    clearTimeout(this.advanceTimer);
    this.imageLoadError.set('Não foi possível carregar o vídeo. Avançando para o próximo item.');
    void this.advance();
  }

  // 𓆟 Prepara a URL da mídia para uso seguro na visualização do player. 𓆟
  safe(item: PlayerItem): SafeResourceUrl {
    const url = item.linkUrl ?? '';
    let resourceUrl = this.cachedSafeLinks.get(url);
    if (!resourceUrl) {
      resourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      this.cachedSafeLinks.set(url, resourceUrl);
      if (this.cachedSafeLinks.size > 2) {
        const oldest = this.cachedSafeLinks.keys().next().value as string | undefined;
        if (oldest) this.cachedSafeLinks.delete(oldest);
      }
    }
    return resourceUrl;
  }

  renderedItems(): PlayerItem[] {
    const currentItem = this.current();
    if (!currentItem) return [];

    const items = [currentItem];
    const currentIndex = this.playlist.findIndex(item => item.key === currentItem.key);
    if (currentIndex < 0 || this.playlist.length < 2) return items;

    const next = this.playlist[(currentIndex + 1) % this.playlist.length];
    if (this.isPreloadablePowerBiLink(next) && next.linkUrl !== currentItem.linkUrl) items.push(next);
    return items;
  }

  private isPreloadablePowerBiLink(item: PlayerItem): boolean {
    if (item.type !== 'LINK' || !item.linkUrl) return false;
    try {
      const url = new URL(item.linkUrl);
      if (url.protocol !== 'https:' || url.hostname !== 'app.powerbi.com') return false;
      const isPublicView = (url.pathname === '/view' || url.pathname === '/view/')
        && !!url.searchParams.get('r');
      const isReportEmbed = (url.pathname === '/reportEmbed' || url.pathname === '/reportEmbed/')
        && !!url.searchParams.get('reportId');
      return isPublicView || isReportEmbed;
    } catch {
      return false;
    }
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
    if (this.refreshing) return;
    this.refreshing = true;
    this.refreshSubscription?.unsubscribe();
    this.refreshSubscription = this.usecase.execute(this.token()).subscribe({
      next: (result: PlayerPlaylist) => {
        this.refreshing = false;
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
          this.imageLoadError.set('');
          void this.advance();
        } else if (!this.current() || !result.items.some(item => item.key === this.current()?.key)) {
          void this.advance();
        }
      },
      error: () => {
        this.refreshing = false;
        this.connected.set(false);
        if (!this.playlist.length) this.current.set(null);
        this.refreshMs = IDLE_RETRY_MS;
        if (this.refreshTimer) clearInterval(this.refreshTimer);
        this.refreshTimer = setInterval(() => this.refresh(), this.refreshMs);
      },
    });
  }

  // 𓆟 Avança valor correspondente. 𓆟
  private async advance(): Promise<void> {
    const request = ++this.advanceRequest;
    clearTimeout(this.advanceTimer);
    if (!this.playlist.length) {
      this.current.set(null);
      this.advanceTimer = setTimeout(() => { void this.advance(); }, IDLE_RETRY_MS);
      return;
    }
    const at = this.playlist.findIndex(i => i.key === this.current()?.key);
    const next = this.playlist[(at + 1) % this.playlist.length];
    let loaded = true;
    if (next.type === 'IMAGE') {
      loaded = next.mediaUrl ? await this.preloadImage(next.mediaUrl) : false;
    }

    if (request !== this.advanceRequest) return;
    const currentAt = this.playlist.findIndex(item => item.key === this.current()?.key);
    const currentNext = this.playlist[(currentAt + 1) % this.playlist.length];
    if (currentNext.key !== next.key || currentNext.type !== next.type || currentNext.mediaUrl !== next.mediaUrl) {
      void this.advance();
      return;
    }
    if (!loaded) {
      this.imageLoadError.set('Não foi possível carregar a imagem. Tentando novamente.');
      this.advanceTimer = setTimeout(() => { void this.advance(); }, IDLE_RETRY_MS);
      return;
    }

    this.imageLoadError.set('');
    this.current.set(currentNext);
    this.preloadFollowing(currentNext);
    const duration = currentNext.type === 'VIDEO'
      ? (currentNext.naturalSeconds ?? currentNext.seconds)
      : currentNext.seconds;
    this.advanceTimer = setTimeout(() => { void this.advance(); }, Math.max(1, duration) * 1000);
  }

  private preloadFollowing(item: PlayerItem): void {
    const at = this.playlist.findIndex(candidate => candidate.key === item.key);
    for (let offset = 1; offset <= 2 && offset < this.playlist.length; offset++) {
      const next = this.playlist[(at + offset) % this.playlist.length];
      if (next?.type === 'IMAGE' && next.mediaUrl) this.preloadImage(next.mediaUrl);
      if (next?.type === 'VIDEO' && next.mediaUrl) this.preloadVideo(next.mediaUrl);
    }
  }

  private preloadVideo(url: string): void {
    if (this.preloadedVideoElements.has(url)) return;

    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = url;
    this.preloadedVideoElements.set(url, video);
    if (this.preloadedVideoElements.size > 2) {
      const oldest = this.preloadedVideoElements.keys().next().value as string | undefined;
      if (oldest) {
        const oldVideo = this.preloadedVideoElements.get(oldest);
        oldVideo?.removeAttribute('src');
        oldVideo?.load();
        this.preloadedVideoElements.delete(oldest);
      }
    }
  }

  private preloadImage(url: string): Promise<boolean> {
    const cached = this.preloadedImages.get(url);
    if (cached) return cached;

    const image = new Image();
    let promise: Promise<boolean>;
    promise = new Promise<boolean>(resolve => {
      let settled = false;
      const finish = (loaded: boolean) => {
        if (settled) return;
        settled = true;
        resolve(loaded);
      };
      const decode = () => {
        if (typeof image.decode !== 'function') {
          finish(true);
          return;
        }
        void image.decode().then(() => finish(true), () => finish(false));
      };

      image.onload = decode;
      image.onerror = () => finish(false);
      image.src = url;
      if (image.complete) {
        if (image.naturalWidth > 0) decode();
        else finish(false);
      }
    });
    this.preloadedImages.set(url, promise);
    if (this.preloadedImages.size > 3) {
      const oldest = this.preloadedImages.keys().next().value as string | undefined;
      if (oldest) this.preloadedImages.delete(oldest);
    }
    void promise.then(loaded => {
      if (!loaded && this.preloadedImages.get(url) === promise) this.preloadedImages.delete(url);
    });
    return promise;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
