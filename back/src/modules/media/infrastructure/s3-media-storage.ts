import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { MediaFile } from '../domain/media-file.entity';
import { MediaMeta, MediaStorage } from '../domain/media-storage';

@Injectable()
export class S3MediaStorage extends MediaStorage implements OnModuleDestroy {
  private readonly logger = new Logger(S3MediaStorage.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly prefix: string;

  constructor(private readonly prisma: PrismaService, config: ConfigService) {
    super();
    this.bucket = config.getOrThrow<string>('S3_MEDIA_BUCKET');
    this.prefix = config.get<string>('S3_MEDIA_PREFIX', 'media').replace(/^\/+|\/+$/g, '');
    this.client = new S3Client({ region: config.getOrThrow<string>('AWS_REGION') });
  }

  onModuleDestroy(): void {
    this.client.destroy();
  }

  async save(input: { data: Buffer; mimeType: string; originalName: string }): Promise<number> {
    const row = await this.prisma.mediaFile.create({
      data: {
        mimeType: input.mimeType,
        originalName: input.originalName,
        sizeBytes: input.data.length,
        status: 'PENDING',
      },
      select: { id: true },
    });

    try {
      await this.client.send(new PutObjectCommand({
        Bucket: this.bucket,
        Key: this.objectKey(row.id),
        Body: input.data,
        ContentLength: input.data.length,
        ContentType: input.mimeType,
      }));
      return row.id;
    } catch (uploadError) {
      const cleanupErrors: unknown[] = [];
      try {
        await this.client.send(new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: this.objectKey(row.id),
        }));
      } catch (error) {
        cleanupErrors.push(error);
      }
      try {
        await this.prisma.mediaFile.deleteMany({ where: { id: row.id } });
      } catch (error) {
        cleanupErrors.push(error);
      }
      if (cleanupErrors.length > 0) {
        throw new AggregateError(
          [uploadError, ...cleanupErrors],
          `Falha ao salvar a mídia ${row.id} no S3 e limpar os dados associados.`,
        );
      }
      throw uploadError;
    }
  }

  async confirm(id: number): Promise<void> {
    const row = await this.prisma.mediaFile.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!row) throw new Error('Mídia não encontrada para confirmação.');

    const media = MediaFile.restore(row.id, row.status);
    media.confirm();
    const result = await this.prisma.mediaFile.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: media.status },
    });
    if (result.count > 1) throw new Error('Estado de mídia atualizado mais de uma vez.');
  }

  async findMeta(id: number): Promise<MediaMeta | null> {
    return this.prisma.mediaFile.findUnique({
      where: { id, status: 'READY' },
      select: { id: true, mimeType: true, originalName: true, sizeBytes: true },
    });
  }

  async readRange(id: number, start: number, endInclusive: number): Promise<Buffer> {
    if (!Number.isInteger(start) || !Number.isInteger(endInclusive) || start < 0 || endInclusive < start) {
      throw new Error('Intervalo de bytes inválido.');
    }

    const response = await this.client.send(new GetObjectCommand({
      Bucket: this.bucket,
      Key: this.objectKey(id),
      Range: `bytes=${start}-${endInclusive}`,
    }));
    if (!response.Body) throw new Error(`O S3 retornou uma resposta sem conteúdo para a mídia ${id}.`);

    const data = Buffer.from(await response.Body.transformToByteArray());
    const expectedLength = endInclusive - start + 1;
    if (data.length !== expectedLength) {
      throw new Error(`O S3 retornou ${data.length} bytes para um intervalo de ${expectedLength} bytes da mídia ${id}.`);
    }
    return data;
  }

  async requestDeletion(id: number): Promise<void> {
    const row = await this.prisma.mediaFile.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!row) return;

    const media = MediaFile.restore(row.id, row.status);
    media.requestDeletion();
    await this.prisma.mediaFile.updateMany({
      where: { id, status: { in: ['PENDING', 'READY', 'DELETE_REQUESTED'] } },
      data: { status: 'DELETE_REQUESTED' },
    });
  }

  async delete(id: number): Promise<void> {
    await this.requestDeletion(id);
    const row = await this.prisma.mediaFile.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!row) return;

    const media = MediaFile.restore(row.id, row.status);
    media.beginDeletion();
    await this.prisma.mediaFile.updateMany({
      where: { id, status: 'DELETE_REQUESTED' },
      data: { status: 'DELETING' },
    });

    await this.client.send(new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: this.objectKey(id),
    }));
    media.markDeleted();
    await this.prisma.mediaFile.deleteMany({ where: { id, status: 'DELETING' } });
  }

  async purgePendingOlderThan(cutoff: Date): Promise<number> {
    const rows = await this.prisma.mediaFile.findMany({
      where: { status: 'PENDING', createdAt: { lt: cutoff } },
      select: { id: true },
      take: 500,
    });
    if (rows.length === 0) return 0;

    await Promise.all(rows.map(row => this.client.send(new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: this.objectKey(row.id),
    }))));
    await this.prisma.mediaFile.deleteMany({ where: { id: { in: rows.map(row => row.id) } } });
    return rows.length;
  }

  async retryRequestedDeletions(limit = 500): Promise<number> {
    const rows = await this.prisma.mediaFile.findMany({
      where: { status: { in: ['DELETE_REQUESTED', 'DELETING'] } },
      select: { id: true },
      take: limit,
    });

    let retried = 0;
    for (const row of rows) {
      try {
        await this.delete(row.id);
        retried += 1;
      } catch (error) {
        await this.prisma.mediaFile.updateMany({
          where: { id: row.id, status: 'DELETING' },
          data: { status: 'DELETE_REQUESTED' },
        });
        this.logger.error(
          `Falha ao repetir exclusão da mídia ${row.id} no S3.`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }
    return retried;
  }

  async purgeUnreferencedReadyOlderThan(cutoff: Date): Promise<number> {
    const rows = await this.prisma.mediaFile.findMany({
      where: { status: 'READY', createdAt: { lt: cutoff }, publication: null },
      select: { id: true },
      take: 500,
    });
    if (rows.length === 0) return 0;

    await Promise.all(rows.map(row => this.client.send(new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: this.objectKey(row.id),
    }))));
    await this.prisma.mediaFile.deleteMany({ where: { id: { in: rows.map(row => row.id) } } });
    return rows.length;
  }

  private objectKey(id: number): string {
    if (!Number.isInteger(id) || id < 1) throw new Error('ID de mídia inválido.');
    return this.prefix ? `${this.prefix}/${id}` : String(id);
  }
}
