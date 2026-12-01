// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de shared module e registra suas dependencias.
import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { Clock } from '../domain/clock';
import { PublicLinkTokenGenerator } from '../domain/public-link-token-generator';
import { CryptoPublicLinkTokenGenerator } from './crypto-public-link-token-generator';
import { PrismaService } from './prisma.service';
import { SystemClock } from './system-clock';
import { CurrentUserProvider } from '../domain/current-user.provider';
import { PrismaCurrentUserProvider } from './prisma-current-user.provider';
import { ObservabilityService } from '../presentation/observability/observability.service';
import { HttpObservabilityMiddleware } from '../presentation/observability/http-observability.middleware';
import { MetricsController } from '../presentation/observability/metrics.controller';

@Global()
@Module({
  controllers: [MetricsController],
  providers: [
    ObservabilityService,
    HttpObservabilityMiddleware,
    PrismaService,
    { provide: CurrentUserProvider, useClass: PrismaCurrentUserProvider },
    { provide: Clock, useClass: SystemClock },
    { provide: PublicLinkTokenGenerator, useClass: CryptoPublicLinkTokenGenerator },
  ],
  exports: [PrismaService, Clock, PublicLinkTokenGenerator, ObservabilityService, CurrentUserProvider],
})
export class SharedModule implements NestModule {
  // Implementa a operacao configure da classe SharedModule.
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(HttpObservabilityMiddleware).forRoutes('*');
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
