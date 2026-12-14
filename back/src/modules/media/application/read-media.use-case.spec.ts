// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa o caso de uso de leitura de midia e as regras de acesso associadas.
import { MediaStorage } from '../domain/media-storage';
import { ReadMediaUseCase } from './read-media.use-case';
import { Readable } from 'node:stream';

describe('ReadMediaUseCase', () => {
  it('serves the 4K rendition for image requests and falls back when missing', async () => {
    const storage = {
      findMeta: jest.fn().mockResolvedValue({
        id: 12,
        mimeType: 'image/jpeg',
        originalName: 'poster.jpg',
        sizeBytes: 1200,
      }),
      openTvRendition: jest.fn().mockResolvedValue(null),
      readRange: jest.fn().mockResolvedValue(Buffer.from('original')),
      storeTvRendition: jest.fn(),
      openRange: jest.fn(),
    } as unknown as MediaStorage;
    const generator = { generateTv4k: jest.fn().mockResolvedValue(Buffer.from('optimized')) };
    storage.openTvRendition = jest.fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
      data: Readable.from(Buffer.from('optimized')),
      sizeBytes: 9,
      });
    const useCase = new ReadMediaUseCase(storage, generator);

    await expect(useCase.execute({ mediaId: 12, tvRendition: true })).resolves.toMatchObject({
      meta: { sizeBytes: 9 },
      partial: false,
      start: 0,
      end: 8,
    });
    expect(storage.storeTvRendition).toHaveBeenCalledWith(
      12,
      Buffer.from('optimized'),
      'image/jpeg',
    );

    storage.openTvRendition = jest.fn().mockResolvedValue(null);
    generator.generateTv4k.mockResolvedValue(null);
    await expect(useCase.execute({ mediaId: 12, tvRendition: true })).resolves.toMatchObject({
      meta: { sizeBytes: 8 },
      data: Buffer.from('original'),
    });
  });
  it('streams regular image requests instead of buffering the complete image', async () => {
    const stream = Readable.from(Buffer.from('image'));
    const storage = {
      findMeta: jest.fn().mockResolvedValue({
        id: 12,
        mimeType: 'image/jpeg',
        originalName: 'poster.jpg',
        sizeBytes: 5,
      }),
      openRange: jest.fn().mockResolvedValue(stream),
    } as unknown as MediaStorage;
    const useCase = new ReadMediaUseCase(storage, { generateTv4k: jest.fn() } as never);

    await expect(useCase.execute({ mediaId: 12 })).resolves.toMatchObject({
      partial: false,
      data: stream,
    });
    expect(storage.openRange).toHaveBeenCalledWith(12, 0, 4);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
