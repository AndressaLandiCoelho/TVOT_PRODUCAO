// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o middleware HTTP de http observability middleware.
import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { ObservabilityService } from './observability.service';

@Injectable()
export class HttpObservabilityMiddleware implements NestMiddleware {
  // Inicializa a classe HttpObservabilityMiddleware e suas dependencias.
  constructor(private readonly observability: ObservabilityService) {}

  // Implementa a operacao use da classe HttpObservabilityMiddleware.
  use(req: Request, res: Response, next: NextFunction): void {
    const requestId = typeof req.headers['x-request-id'] === 'string'
      ? req.headers['x-request-id']
      : randomUUID();
    req.headers['x-request-id'] = requestId;
    res.setHeader('x-request-id', requestId);

    const start = process.hrtime.bigint();
    res.on('finish', () => {
      const durationSeconds = Number(process.hrtime.bigint() - start) / 1e9;
      const route = req.route?.path ?? req.path;
      this.observability.observeHttp(req.method, route, res.statusCode, durationSeconds);
    });
    next();
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
