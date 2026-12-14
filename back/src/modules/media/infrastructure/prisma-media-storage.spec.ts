// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa o armazenamento local de midia implementado pelo repositorio Prisma.
import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { PrismaMediaStorage } from './prisma-media-storage';

describe('PrismaMediaStorage', () => {
  let root: string;
  let storage: PrismaMediaStorage;
  const mediaFile = { create: jest.fn() };

  beforeEach(async () => {
    root = await fs.mkdtemp(path.join(os.tmpdir(), 'tvot-media-storage-'));
    mediaFile.create.mockResolvedValue({ id: 42 });
    storage = new PrismaMediaStorage(
      { mediaFile } as unknown as PrismaService,
      new ConfigService({ MEDIA_ROOT: root }),
    );
  });

  afterEach(async () => {
    await fs.rm(root, { recursive: true, force: true });
  });

  it('stores the source image and its 4K rendition separately', async () => {
    const original = Buffer.from('original image');
    const rendition = Buffer.from('optimized image');

    await storage.save({
      data: original,
      mimeType: 'image/jpeg',
      originalName: 'photo.jpg',
      tvRendition: rendition,
    });

    await expect(storage.readRange(42, 0, original.length - 1)).resolves.toEqual(original);
    await expect(storage.readTvRendition(42)).resolves.toEqual(rendition);
    const streamedRendition = await storage.openTvRendition(42);
    expect(streamedRendition?.sizeBytes).toBe(rendition.length);
    expect(streamedRendition?.data).toBeDefined();
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
