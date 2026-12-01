// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o servico de aplicacao observability service.
import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as client from 'prom-client';

@Injectable()
export class ObservabilityService implements OnModuleDestroy {
  private readonly logger = new Logger('HTTP');
  private readonly httpRequests = new client.Counter({
    name: 'tvot_http_requests_total',
    help: 'Total de requisições HTTP.',
    labelNames: ['method', 'route', 'status'] as const,
  });
  private readonly httpDuration = new client.Histogram({
    name: 'tvot_http_request_duration_seconds',
    help: 'Duração das requisições HTTP em segundos.',
    labelNames: ['method', 'route', 'status'] as const,
    buckets: [0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 30],
  });

  // Inicializa a classe ObservabilityService e suas dependencias.
  constructor() {
    client.collectDefaultMetrics();
  }

  // Implementa a operacao observe Http da classe ObservabilityService.
  observeHttp(method: string, route: string, status: number, durationSeconds: number): void {
    const labels = { method, route, status: String(status) };
    this.httpRequests.inc(labels);
    this.httpDuration.observe(labels, durationSeconds);
    this.logger.log(`${method} ${route} ${status} ${durationSeconds.toFixed(3)}s`);
  }

  // Implementa a operacao metrics da classe ObservabilityService.
  async metrics(): Promise<string> {
    return client.register.metrics();
  }

  // Libera os recursos quando o modulo e encerrado.
  onModuleDestroy(): void {
    client.register.clear();
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
