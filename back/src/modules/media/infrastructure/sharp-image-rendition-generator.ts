// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a geracao de variantes otimizadas de imagem com Sharp.
import { Injectable } from '@nestjs/common';
import sharp, { Sharp } from 'sharp';
import {
  ImageRenditionGenerator,
  ImageRenditionProcessingError,
} from '../domain/image-rendition-generator';

const TV_IMAGE_WIDTH = 3840;
const TV_IMAGE_HEIGHT = 2160;
const MAX_SOURCE_PIXELS = 50_000_000;

@Injectable()
export class SharpImageRenditionGenerator extends ImageRenditionGenerator {
  async generateTv4k(data: Buffer, mimeType: string): Promise<Buffer | null> {
    try {
      const image = sharp(data, { limitInputPixels: MAX_SOURCE_PIXELS });
      const metadata = await image.metadata();
      if (!metadata.width || !metadata.height) {
        throw new ImageRenditionProcessingError('A imagem enviada não possui dimensões válidas.');
      }
      if ((metadata.pages ?? 1) > 1) return null;

      const resized = image
        .rotate()
        .resize({
          width: TV_IMAGE_WIDTH,
          height: TV_IMAGE_HEIGHT,
          fit: 'inside',
          withoutEnlargement: true,
        });
      let output: Sharp;
      switch (mimeType) {
        case 'image/jpeg':
          output = resized.jpeg({ quality: 85, progressive: true });
          break;
        case 'image/png':
          output = resized.png({ compressionLevel: 9, adaptiveFiltering: true });
          break;
        case 'image/webp':
          output = resized.webp({ quality: 85, effort: 4 });
          break;
        default:
          throw new ImageRenditionProcessingError('O formato da imagem não pode ser otimizado.');
      }

      const rendition = await output.toBuffer();
      return rendition.length < data.length ? rendition : null;
    } catch (error) {
      if (error instanceof ImageRenditionProcessingError) throw error;
      throw new ImageRenditionProcessingError('A imagem não pôde ser processada para exibição na TV.');
    }
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
