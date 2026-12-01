// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a media responder.
import { Injectable } from '@nestjs/common';
import { Request, Response } from 'express';
import { SECONDS_PER_HOUR } from '../../../shared/domain/time-units';
import { createHash } from 'crypto';
import { ReadMediaUseCase } from '../application/read-media.use-case';
import { parseRangeHeader } from './range-header';

const MEDIA_CACHE_MAX_AGE_SECONDS = SECONDS_PER_HOUR;

/** ☆ ★ ✮ Escreve a resposta HTTP de uma mídia (200 completo ou 206 parcial). Usado pelos controllers de /media e /player. ☆ ★ ✮ */
@Injectable()
export class MediaResponder {
  // Inicializa a classe MediaResponder e suas dependencias.
  constructor(private readonly readMedia: ReadMediaUseCase) {}

  // Implementa a operacao send da classe MediaResponder.
  async send(req: Request, res: Response, mediaId: number): Promise<void> {
    const range = parseRangeHeader(req.headers.range);
    const result = await this.readMedia.execute({ mediaId, range });

    res.status(result.partial ? 206 : 200);
    const etag = `"${createHash('sha1').update(`${result.meta.id}:${result.meta.sizeBytes}:${result.meta.mimeType}`).digest('hex')}"`;
    res.set({
      'Content-Type': result.meta.mimeType,
      'Content-Length': String(result.data.length),
      'Accept-Ranges': 'bytes',
      'Vary': 'Range',
      ETag: etag,
      // ☆ ★ ✮ O conteúdo de um id nunca muda, então pode ficar em cache no navegador da TV. ☆ ★ ✮
      'Cache-Control': `private, max-age=${MEDIA_CACHE_MAX_AGE_SECONDS}, stale-while-revalidate=300`,
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.headers['if-none-match'] === etag && !req.headers.range) {
      res.status(304).end();
      return;
    }
    if (req.headers['if-match'] && req.headers['if-match'] !== etag) {
      res.status(412).json({
        error: 'PRECONDITION_FAILED',
        message: 'A mídia foi alterada desde a versão informada.',
      });
      return;
    }
    if (result.partial) {
      res.set('Content-Range', `bytes ${result.start}-${result.end}/${result.meta.sizeBytes}`);
    }
    res.end(result.data);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
