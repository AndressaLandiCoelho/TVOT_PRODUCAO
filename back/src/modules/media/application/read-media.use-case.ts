// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso read media use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../shared/domain/errors';
import { BYTES_PER_MEBIBYTE } from '../../../shared/domain/size-units';
import { UnsatisfiableRangeError } from '../domain/errors';
import { MediaMeta, MediaStorage } from '../domain/media-storage';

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
  data: Buffer;
}

// ☆ ★ ✮ Limite por resposta parcial: evita carregar 300 MB na memória a cada requisição de vídeo. ☆ ★ ✮
const MAX_MEDIA_CHUNK_MEBIBYTES = 8;
const MAX_CHUNK_BYTES = MAX_MEDIA_CHUNK_MEBIBYTES * BYTES_PER_MEBIBYTE;

@Injectable()
export class ReadMediaUseCase {
  // Inicializa a classe ReadMediaUseCase e suas dependencias.
  constructor(private readonly storage: MediaStorage) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { mediaId: number; range?: ByteRange }): Promise<MediaChunk> {
    const meta = await this.storage.findMeta(input.mediaId);
    if (!meta) throw new NotFoundError('Mídia não encontrada.');
    const size = meta.sizeBytes;

    if (!input.range) {
      const data = await this.storage.readRange(meta.id, 0, size - 1);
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

    const data = await this.storage.readRange(meta.id, start, end);
    return { meta, partial: true, start, end, data };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
