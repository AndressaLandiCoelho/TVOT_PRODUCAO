// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso read media use case da aplicacao.
import { Injectable, Logger } from '@nestjs/common';
import { NotFoundError } from '../../../shared/domain/errors';
import { BYTES_PER_MEBIBYTE } from '../../../shared/domain/size-units';
import { ImageRenditionGenerator, ImageRenditionProcessingError } from '../domain/image-rendition-generator';
import { UnsatisfiableRangeError } from '../domain/errors';
import { MediaMeta, MediaStorage } from '../domain/media-storage';
import { Readable } from 'node:stream';

export interface ByteRange {
  start?: number;
  end?: number;
  suffixLength?: number;
}

export interface MediaChunk {
  meta: MediaMeta;
  partial: boolean;
  start: number;
  end: number;
  data: Buffer | Readable;
}

// ☆ ★ ✮ Limite por resposta parcial: evita carregar 300 MB na memória a cada requisição de vídeo. ☆ ★ ✮
const MAX_MEDIA_CHUNK_MEBIBYTES = 8;
const MAX_CHUNK_BYTES = MAX_MEDIA_CHUNK_MEBIBYTES * BYTES_PER_MEBIBYTE;

@Injectable()
export class ReadMediaUseCase {
  private readonly logger = new Logger(ReadMediaUseCase.name);

  // Inicializa a classe ReadMediaUseCase e suas dependencias.
  constructor(
    private readonly storage: MediaStorage,
    private readonly imageRenditionGenerator: ImageRenditionGenerator,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { mediaId: number; range?: ByteRange; tvRendition?: boolean }): Promise<MediaChunk> {
    const meta = await this.storage.findMeta(input.mediaId);
    if (!meta) throw new NotFoundError('Mídia não encontrada.');
    const size = meta.sizeBytes;

    if (input.tvRendition && !input.range && meta.mimeType.startsWith('image/')) {
      const rendition = await this.storage.openTvRendition(meta.id);
      if (rendition) {
        if (rendition.sizeBytes === 0) throw new Error(`A variante 4K da mídia ${meta.id} está vazia.`);
        return this.completeStream(meta, rendition.data, rendition.sizeBytes);
      }

      const original = await this.storage.readRange(meta.id, 0, size - 1);
      try {
        const generated = await this.imageRenditionGenerator.generateTv4k(original, meta.mimeType);
        if (generated) {
          try {
            await this.storage.storeTvRendition(meta.id, generated, meta.mimeType);
          } catch (error) {
            this.logger.warn(`Não foi possível armazenar a variante 4K da mídia ${meta.id}: ${String(error)}`);
            return this.completeImage(meta, generated);
          }
          const storedRendition = await this.storage.openTvRendition(meta.id);
          if (!storedRendition) {
            throw new Error(`A variante 4K da mídia ${meta.id} não foi encontrada após ser armazenada.`);
          }
          if (storedRendition.sizeBytes === 0) {
            throw new Error(`A variante 4K da mídia ${meta.id} está vazia.`);
          }
          return this.completeStream(meta, storedRendition.data, storedRendition.sizeBytes);
        }
      } catch (error) {
        if (!(error instanceof ImageRenditionProcessingError)) throw error;
        this.logger.warn(`Não foi possível gerar a variante 4K da mídia ${meta.id}: ${error.message}`);
      }
      return this.completeImage(meta, original);
    }

    if (!input.range) {
      const data = await this.storage.openRange(meta.id, 0, size - 1);
      return { meta, partial: false, start: 0, end: size - 1, data };
    }

    let start: number;
    let end: number;
    if (input.range.suffixLength !== undefined) {
      start = Math.max(size - input.range.suffixLength, 0);
      end = size - 1;
    } else {
      start = input.range.start ?? 0;
      end = input.range.end ?? size - 1;
    }
    if (start >= size || start > end) throw new UnsatisfiableRangeError('Intervalo de bytes inválido.');
    end = Math.min(end, size - 1, start + MAX_CHUNK_BYTES - 1);

    const data = await this.storage.openRange(meta.id, start, end);
    return { meta, partial: true, start, end, data };
  }

  private completeStream(meta: MediaMeta, data: Readable, sizeBytes: number): MediaChunk {
    return {
      meta: { ...meta, sizeBytes },
      partial: false,
      start: 0,
      end: sizeBytes - 1,
      data,
    };
  }

  private completeImage(meta: MediaMeta, data: Buffer): MediaChunk {
    return {
      meta: { ...meta, sizeBytes: data.length },
      partial: false,
      start: 0,
      end: data.length - 1,
      data,
    };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
