// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de media module e registra suas dependencias.
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReadMediaUseCase } from './application/read-media.use-case';
import { MediaStorage } from './domain/media-storage';
import { ImageRenditionGenerator } from './domain/image-rendition-generator';
import { PrismaMediaStorage } from './infrastructure/prisma-media-storage';
import { S3MediaStorage } from './infrastructure/s3-media-storage';
import { SharpImageRenditionGenerator } from './infrastructure/sharp-image-rendition-generator';
import { MediaController } from './presentation/media.controller';
import { MediaResponder } from './presentation/media-responder';
import { MediaCleanupScheduler } from './application/media-cleanup.scheduler';
import { PrismaService } from '../../shared/infrastructure/prisma.service';

function createMediaStorage(prisma: PrismaService, config: ConfigService): MediaStorage {
  const driver = config.get<string>('MEDIA_STORAGE_DRIVER', 'local');
  if (driver === 's3') return new S3MediaStorage(prisma, config);
  if (driver === 'local') return new PrismaMediaStorage(prisma, config);
  throw new Error(`MEDIA_STORAGE_DRIVER inválido: ${driver}. Use "local" ou "s3".`);
}

@Module({
  controllers: [MediaController],
  providers: [
    ReadMediaUseCase,
    MediaResponder,
    MediaCleanupScheduler,
    { provide: ImageRenditionGenerator, useClass: SharpImageRenditionGenerator },
    {
      provide: MediaStorage,
      useFactory: createMediaStorage,
      inject: [PrismaService, ConfigService],
    },
  ],
  exports: [MediaStorage, ReadMediaUseCase, MediaResponder, ImageRenditionGenerator],
})
export class MediaModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
