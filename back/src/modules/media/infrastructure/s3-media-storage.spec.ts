// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa o armazenamento de midia no Amazon S3.

const mockSend = jest.fn();
const mockDestroy = jest.fn();

jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({ send: mockSend, destroy: mockDestroy })),
  DeleteObjectCommand: jest.fn().mockImplementation(input => ({ input })),
  GetObjectCommand: jest.fn().mockImplementation(input => ({ input })),
  PutObjectCommand: jest.fn().mockImplementation(input => ({ input })),
}));

import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { S3MediaStorage } from './s3-media-storage';

describe('S3MediaStorage', () => {
  const mediaFile = {
    create: jest.fn(),
    deleteMany: jest.fn(),
    findUnique: jest.fn(),
    updateMany: jest.fn(),
    findMany: jest.fn(),
  };

  let storage: S3MediaStorage;

  beforeEach(() => {
    jest.clearAllMocks();
    storage = new S3MediaStorage(
      { mediaFile } as unknown as PrismaService,
      new ConfigService({
        AWS_REGION: 'us-east-2',
        S3_MEDIA_BUCKET: 'tvot',
        S3_MEDIA_PREFIX: '/media/',
      }),
    );
  });

  it('saves bytes under the configured prefix and records the metadata', async () => {
    mediaFile.create.mockResolvedValue({ id: 42 });
    mockSend.mockResolvedValue({});

    const id = await storage.save({
      data: Buffer.from('image bytes'),
      mimeType: 'image/jpeg',
      originalName: 'photo.jpg',
    });

    expect(id).toBe(42);
    expect(mediaFile.create).toHaveBeenCalledWith({
      data: {
        mimeType: 'image/jpeg',
        originalName: 'photo.jpg',
        sizeBytes: 11,
        status: 'PENDING',
      },
      select: { id: true },
    });
    expect(mockSend).toHaveBeenCalledWith(expect.objectContaining({
      input: expect.objectContaining({
        Bucket: 'tvot',
        Key: 'media/42',
        ContentType: 'image/jpeg',
        ContentLength: 11,
      }),
    }));
  });

  it('requests only the requested byte range from S3', async () => {
    mockSend.mockResolvedValue({
      Body: { transformToByteArray: async () => Buffer.from('abc') },
    });

    await expect(storage.readRange(42, 0, 2)).resolves.toEqual(Buffer.from('abc'));
    expect(mockSend).toHaveBeenCalledWith(expect.objectContaining({
      input: expect.objectContaining({
        Bucket: 'tvot',
        Key: 'media/42',
        Range: 'bytes=0-2',
      }),
    }));
  });

  it('stores and reads the 4K image rendition beside the original object', async () => {
    mediaFile.create.mockResolvedValue({ id: 42 });
    mockSend.mockResolvedValue({
      Body: { transformToByteArray: async () => Buffer.from('optimized image') },
    });

    await storage.save({
      data: Buffer.from('original image'),
      mimeType: 'image/jpeg',
      originalName: 'photo.jpg',
      tvRendition: Buffer.from('optimized image'),
    });
    await expect(storage.readTvRendition(42)).resolves.toEqual(Buffer.from('optimized image'));

    expect(mockSend).toHaveBeenCalledWith(expect.objectContaining({
      input: expect.objectContaining({
        Bucket: 'tvot',
        Key: 'media/42.tv4k',
        ContentType: 'image/jpeg',
      }),
    }));
  });

  it('opens the 4K rendition as a stream with its stored size', async () => {
    const body = { pipe: jest.fn() };
    mockSend.mockResolvedValue({ Body: body, ContentLength: 1024 });

    await expect(storage.openTvRendition(42)).resolves.toEqual({
      data: body,
      sizeBytes: 1024,
    });
  });
});

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
