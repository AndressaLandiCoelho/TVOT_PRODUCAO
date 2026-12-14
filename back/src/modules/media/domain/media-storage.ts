// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a media storage.
import { Readable } from 'node:stream';

export interface MediaMeta {
  id: number;
  mimeType: string;
  originalName: string;
  sizeBytes: number;
}

// Porta de armazenamento: casos de uso dependem dela, não do adaptador físico.
export abstract class MediaStorage {
  // Persiste save no armazenamento apropriado.
  abstract save(input: {
    data: Buffer;
    mimeType: string;
    originalName: string;
    tvRendition?: Buffer;
  }): Promise<number>;
  abstract storeTvRendition(id: number, data: Buffer, mimeType: string): Promise<void>;
  // Implementa a operacao confirm da classe MediaStorage.
  abstract confirm(id: number): Promise<void>;
  // Busca e retorna find Meta para uso pela aplicacao.
  abstract findMeta(id: number): Promise<MediaMeta | null>;
  /** ☆ ★ ✮ Lê bytes [start, endInclusive]. Permite servir vídeo por partes (HTTP Range). ☆ ★ ✮ */
  abstract readRange(id: number, start: number, endInclusive: number): Promise<Buffer>;
  /** Abre um stream sem carregar o intervalo inteiro na memória da API. */
  abstract openRange(id: number, start: number, endInclusive: number): Promise<Readable>;
  abstract openTvRendition(id: number): Promise<{ data: Readable; sizeBytes: number } | null>;
  abstract readTvRendition(id: number): Promise<Buffer | null>;
  // Remove delete de acordo com as regras da aplicacao.
  abstract delete(id: number): Promise<void>;
  // Implementa a operacao request Deletion da classe MediaStorage.
  abstract requestDeletion(id: number): Promise<void>;
  // Remove purge Pending Older Than de acordo com as regras da aplicacao.
  abstract purgePendingOlderThan(cutoff: Date): Promise<number>;
  // Remove purge Unreferenced Ready Older Than de acordo com as regras da aplicacao.
  abstract purgeUnreferencedReadyOlderThan(cutoff: Date): Promise<number>;
  // Implementa a operacao retry Requested Deletions da classe MediaStorage.
  abstract retryRequestedDeletions(limit?: number): Promise<number>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
