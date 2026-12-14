// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa a geracao de variantes de imagem usando Sharp.
import sharp from 'sharp';
import { SharpImageRenditionGenerator } from './sharp-image-rendition-generator';

describe('SharpImageRenditionGenerator', () => {
  it('creates a smaller PNG rendition capped to 4K dimensions', async () => {
    const width = 3841;
    const height = 2161;
    const original = await sharp({
      create: {
        width,
        height,
        channels: 3,
        background: '#315c98',
      },
    }).png({ compressionLevel: 0 }).toBuffer();

    const rendition = await new SharpImageRenditionGenerator().generateTv4k(original, 'image/png');

    expect(rendition).not.toBeNull();
    expect(rendition!.length).toBeLessThan(original.length);
    const metadata = await sharp(rendition!).metadata();
    expect(metadata.width).toBeLessThanOrEqual(3840);
    expect(metadata.height).toBeLessThanOrEqual(2160);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
