// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de media rules.
import { detectMedia } from './media-rules';

const pad = (bytes: number[]) => Buffer.concat([Buffer.from(bytes), Buffer.alloc(32)]);

describe('detectMedia', () => {
  it('reconhece JPEG, PNG, WEBP e MP4 pela assinatura', () => {
    expect(detectMedia(pad([0xff, 0xd8, 0xff, 0xe0]))?.mimeType).toBe('image/jpeg');
    expect(detectMedia(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.mimeType).toBe('image/png');
    expect(detectMedia(Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 '), Buffer.alloc(8)]))?.mimeType).toBe('image/webp');
    const mp4 = detectMedia(Buffer.concat([Buffer.alloc(4), Buffer.from('ftypisom'), Buffer.alloc(16)]));
    expect(mp4).toEqual({ mimeType: 'video/mp4', kind: 'VIDEO' });
  });

  it('rejeita o que não é mídia aceita (ex.: texto, executável renomeado)', () => {
    expect(detectMedia(Buffer.from('MZ este nao e uma imagem de verdade, so texto longo'))).toBeNull();
    expect(detectMedia(Buffer.alloc(4))).toBeNull();
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
