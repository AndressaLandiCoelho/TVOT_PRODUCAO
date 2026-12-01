// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de publications module e registra suas dependencias.
import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { ChangePublicationStatusUseCase } from './application/use-cases/change-publication-status.use-case';
import { CreatePublicationUseCase } from './application/use-cases/create-publication.use-case';
import { DeletePublicationUseCase } from './application/use-cases/delete-publication.use-case';
import { GetPublicationUseCase } from './application/use-cases/get-publication.use-case';
import { ListPublicationsUseCase } from './application/use-cases/list-publications.use-case';
import { PurgeExpiredPublicationsUseCase } from './application/use-cases/purge-expired-publications.use-case';
import { UpdatePublicationUseCase } from './application/use-cases/update-publication.use-case';
import { PublicationRetentionScheduler } from './application/publication-retention.scheduler';
import { PublicationRepository } from './domain/publication.repository';
import { PublicationUsageChecker } from './domain/publication-usage-checker';
import { PrismaPublicationRepository } from './infrastructure/prisma-publication.repository';
import { PrismaPublicationUsageChecker } from './infrastructure/prisma-publication-usage-checker';
import { PublicationPruningPort } from './application/publication-pruning.port';
import { PrismaPublicationPruningAdapter } from './infrastructure/prisma-publication-pruning.adapter';
import { PublicationsController } from './presentation/publications.controller';

@Module({
  imports: [MediaModule],
  controllers: [PublicationsController],
  providers: [
    CreatePublicationUseCase,
    UpdatePublicationUseCase,
    ChangePublicationStatusUseCase,
    DeletePublicationUseCase,
    GetPublicationUseCase,
    ListPublicationsUseCase,
    PurgeExpiredPublicationsUseCase,
    PublicationRetentionScheduler,
    { provide: PublicationRepository, useClass: PrismaPublicationRepository },
    { provide: PublicationUsageChecker, useClass: PrismaPublicationUsageChecker },
    { provide: PublicationPruningPort, useClass: PrismaPublicationPruningAdapter },
  ],
  exports: [PublicationRepository],
})
export class PublicationsModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
