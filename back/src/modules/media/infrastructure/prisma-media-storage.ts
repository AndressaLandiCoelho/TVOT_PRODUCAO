// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a prisma media storage.

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { MediaMeta, MediaStorage } from '../domain/media-storage';
import { MediaFile } from '../domain/media-file.entity';

@Injectable()
export class PrismaMediaStorage extends MediaStorage {
  private readonly root: string;

  // Inicializa a classe PrismaMediaStorage e suas dependencias.
  constructor(private readonly prisma: PrismaService, config: ConfigService) {
    super();
    this.root = path.resolve(config.get<string>('MEDIA_ROOT', './storage/media'));
  }

  // Persiste save no armazenamento apropriado.
  async save(input: { data: Buffer; mimeType: string; originalName: string }): Promise<number> {
    await fs.mkdir(this.root, { recursive: true });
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
      await fs.writeFile(this.filePath(row.id), input.data, { flag: 'wx' });
      return row.id;
    } catch (error) {
      await this.prisma.mediaFile.deleteMany({ where: { id: row.id } });
      throw error;
    }
  }

  // Implementa a operacao confirm da classe PrismaMediaStorage.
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

  // Busca e retorna find Meta para uso pela aplicacao.
  async findMeta(id: number): Promise<MediaMeta | null> {
    return this.prisma.mediaFile.findUnique({
      where: { id, status: 'READY' },
      select: { id: true, mimeType: true, originalName: true, sizeBytes: true },
    });
  }

  // Busca e retorna read Range para uso pela aplicacao.
  async readRange(id: number, start: number, endInclusive: number): Promise<Buffer> {
    const handle = await fs.open(this.filePath(id), 'r');
    try {
      const length = endInclusive - start + 1;
      const buffer = Buffer.alloc(length);
      const { bytesRead } = await handle.read(buffer, 0, length, start);
      return buffer.subarray(0, bytesRead);
    } finally {
      await handle.close();
    }
  }

  // Implementa a operacao request Deletion da classe PrismaMediaStorage.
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

  // Remove delete de acordo com as regras da aplicacao.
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

    try {
      await fs.unlink(this.filePath(id)).catch(error => {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      });
      media.markDeleted();
      await this.prisma.mediaFile.deleteMany({ where: { id, status: 'DELETING' } });
    } catch (error) {
      throw error;
    }
  }

  // Remove purge Pending Older Than de acordo com as regras da aplicacao.
  async purgePendingOlderThan(cutoff: Date): Promise<number> {
    const rows = await this.prisma.mediaFile.findMany({
      where: { status: 'PENDING', createdAt: { lt: cutoff } },
      select: { id: true },
      take: 500,
    });
    if (rows.length === 0) return 0;

    await Promise.all(rows.map(row => fs.unlink(this.filePath(row.id)).catch(error => {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    })));
    await this.prisma.mediaFile.deleteMany({ where: { id: { in: rows.map(row => row.id) } } });
    return rows.length;
  }

  // Implementa a operacao retry Requested Deletions da classe PrismaMediaStorage.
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
      } catch {
        await this.prisma.mediaFile.updateMany({
          where: { id: row.id, status: 'DELETING' },
          data: { status: 'DELETE_REQUESTED' },
        }).catch(() => undefined);
      }
    }
    return retried;
  }

  // Remove purge Unreferenced Ready Older Than de acordo com as regras da aplicacao.
  async purgeUnreferencedReadyOlderThan(cutoff: Date): Promise<number> {
    const rows = await this.prisma.mediaFile.findMany({
      where: { status: 'READY', createdAt: { lt: cutoff }, publication: null },
      select: { id: true },
      take: 500,
    });
    if (rows.length === 0) return 0;

    await Promise.all(rows.map(row => fs.unlink(this.filePath(row.id)).catch(error => {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    })));
    await this.prisma.mediaFile.deleteMany({ where: { id: { in: rows.map(row => row.id) } } });
    return rows.length;
  }

  // Implementa a operacao file Path da classe PrismaMediaStorage.
  private filePath(id: number): string {
    if (!Number.isInteger(id) || id < 1) throw new Error('ID de mídia inválido.');
    return path.join(this.root, String(id));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
