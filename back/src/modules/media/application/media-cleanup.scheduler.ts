// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Agenda e executa tarefas periodicas de media cleanup scheduler.
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { MediaStorage } from '../domain/media-storage';

const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;
const ORPHAN_AGE_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class MediaCleanupScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MediaCleanupScheduler.name);
  private timer: ReturnType<typeof setInterval> | null = null;

  // Inicializa a classe MediaCleanupScheduler e suas dependencias.
  constructor(private readonly storage: MediaStorage) {}

  // Inicializa os recursos necessarios quando o modulo e iniciado.
  onModuleInit(): void {
    void this.runCleanup();
    this.timer = setInterval(() => void this.runCleanup(), CLEANUP_INTERVAL_MS);
    this.timer.unref();
  }

  // Libera os recursos quando o modulo e encerrado.
  onModuleDestroy(): void {
    if (this.timer !== null) clearInterval(this.timer);
  }

  // Implementa a operacao run Cleanup da classe MediaCleanupScheduler.
  private async runCleanup(): Promise<void> {
    try {
      const cutoff = new Date(Date.now() - ORPHAN_AGE_MS);
      const pending = await this.storage.purgePendingOlderThan(cutoff);
      const unreferenced = await this.storage.purgeUnreferencedReadyOlderThan(cutoff);
      const retried = await this.storage.retryRequestedDeletions();
      const removed = pending + unreferenced + retried;
      if (removed > 0) this.logger.log(`${removed} mídia(s) órfã(s) removida(s).`);
    } catch (error) {
      this.logger.error(
        'Falha ao remover mídias órfãs.',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
