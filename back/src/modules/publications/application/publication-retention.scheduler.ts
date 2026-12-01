// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Agenda e executa tarefas periodicas de publication retention scheduler.
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PurgeExpiredPublicationsUseCase } from './use-cases/purge-expired-publications.use-case';

const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class PublicationRetentionScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PublicationRetentionScheduler.name);
  private timer: ReturnType<typeof setInterval> | null = null;

  // Inicializa a classe PublicationRetentionScheduler e suas dependencias.
  constructor(private readonly purgeExpiredPublications: PurgeExpiredPublicationsUseCase) {}

  // Inicializa os recursos necessarios quando o modulo e iniciado.
  onModuleInit(): void {
    this.runCleanup();
    this.timer = setInterval(() => this.runCleanup(), CLEANUP_INTERVAL_MS);
    this.timer.unref();
  }

  // Libera os recursos quando o modulo e encerrado.
  onModuleDestroy(): void {
    if (this.timer !== null) clearInterval(this.timer);
  }

  // Implementa a operacao run Cleanup da classe PublicationRetentionScheduler.
  private runCleanup(): void {
    void this.purgeExpiredPublications.execute()
      .then(deletedCount => {
        if (deletedCount > 0) {
          this.logger.log(`${deletedCount} conteúdo(s) expirado(s) removido(s).`);
        }
      })
      .catch((error: unknown) => {
        this.logger.error(
          'Falha ao remover conteúdos expirados.',
          error instanceof Error ? error.stack : String(error),
        );
      });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
