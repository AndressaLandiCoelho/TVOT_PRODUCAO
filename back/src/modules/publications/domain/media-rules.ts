// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a media rules.
import { BYTES_PER_MEBIBYTE } from '../../../shared/domain/size-units';

// ☆ ★ ✮ Regras sobre arquivos de mídia aceitos. Detectamos o tipo pelos primeiros bytes (assinatura ☆ ★ ✮
// ☆ ★ ✮ do arquivo) e NÃO pela extensão/Content-Type enviados pelo cliente, que podem mentir. ☆ ★ ✮
export const MAX_UPLOAD_MEBIBYTES = 300;
export const MAX_MEDIA_BYTES = MAX_UPLOAD_MEBIBYTES * BYTES_PER_MEBIBYTE;

export interface DetectedMedia {
  mimeType: string;
  kind: 'IMAGE' | 'VIDEO';
}

const MP4_BRANDS = ['isom', 'iso2', 'iso5', 'iso6', 'mp41', 'mp42', 'avc1', 'M4V ', 'dash', 'mmp4'];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// Implementa a operacao detect Media.
export function detectMedia(buffer: Buffer): DetectedMedia | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', kind: 'IMAGE' };
  }
  if (PNG_SIGNATURE.every((b, i) => buffer[i] === b)) {
    return { mimeType: 'image/png', kind: 'IMAGE' };
  }
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return { mimeType: 'image/webp', kind: 'IMAGE' };
  }
  if (buffer.toString('ascii', 4, 8) === 'ftyp' && MP4_BRANDS.includes(buffer.toString('ascii', 8, 12))) {
    return { mimeType: 'video/mp4', kind: 'VIDEO' };
  }
  return null;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
