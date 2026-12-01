// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de player controller.
import { Controller, Get, Param, ParseIntPipe, Query, Req, Res } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiHeader, ApiOkResponse, ApiNotFoundResponse, ApiResponse, ApiTags } from '@nestjs/swagger';
import { createHash } from 'crypto';
import { Request, Response } from 'express';
import { Public } from '../../../shared/presentation/auth/public.decorator';
import { MediaResponder } from '../../media/presentation/media-responder';
import { PlayerMediaAccessPolicy } from '../application/player-media-access-policy';
import { GetPlaylistUseCase } from '../application/get-playlist.use-case';
import { toPlayerPlaylistItemView } from './player-playlist.view';

@Controller('player')
@ApiTags('Player')
@Public()
export class PlayerController {
  // Inicializa a classe PlayerController e suas dependencias.
  constructor(
    private readonly getPlaylist: GetPlaylistUseCase,
    private readonly mediaAccess: PlayerMediaAccessPolicy,
    private readonly responder: MediaResponder,
    private readonly jwt: JwtService,
  ) {}

  // Implementa a operacao signed Media da classe PlayerController.
  @Get('media/:mediaId')
  @ApiOkResponse({ description: 'Arquivo completo via URL assinada.' })
  @ApiResponse({ status: 206, description: 'Chunk solicitado com Content-Range.' })
  @ApiResponse({ status: 416, description: 'Intervalo de bytes inválido.' })
  async signedMedia(
    @Param('mediaId', ParseIntPipe) mediaId: number,
    @Query('access') access: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.mediaAccess.authorizeSigned({ access, mediaId });
    await this.responder.send(req, res, mediaId);
  }

  // Implementa a operacao media da classe PlayerController.
  @Get(':token/media/:mediaId')
  @ApiOkResponse({ description: 'Arquivo completo.' })
  @ApiHeader({ name: 'Range', description: 'Exemplo: bytes=0-8388607', required: false })
  @ApiResponse({ status: 206, description: 'Chunk solicitado com Content-Range.' })
  @ApiResponse({ status: 416, description: 'Intervalo de bytes inválido.' })
  @ApiNotFoundResponse({ description: 'Token ou mídia não disponível no agendamento ativo.' })
  async media(
    @Param('token') token: string,
    @Param('mediaId', ParseIntPipe) mediaId: number,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.mediaAccess.authorizeLegacy({ token, mediaId });
    await this.responder.send(req, res, mediaId);
  }

  // Implementa a operacao playlist da classe PlayerController.
  @Get(':token')
  async playlist(
    @Param('token') token: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const playlist = await this.getPlaylist.execute({ token });
    const items = await Promise.all(playlist.items.map(async (item) => {
      let signedMediaUrl: string | undefined;
      if (item.mediaFileId !== null) {
        const access = await this.jwt.signAsync(
          { aud: 'player-media', programId: playlist.program.id, mediaId: item.mediaFileId },
          { expiresIn: 300 },
        );
        const base = process.env.PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? '';
        signedMediaUrl = `${base}/player/media/${item.mediaFileId}?access=${encodeURIComponent(access)}`;
      }
      return toPlayerPlaylistItemView(item, token, signedMediaUrl);
    }));

    const version = createHash('sha1').update(JSON.stringify({
      p: playlist.program,
      pollSeconds: playlist.pollSeconds,
      items,
    })).digest('hex');
    const etag = `"${version}"`;
    res.set({ ETag: etag, 'Cache-Control': 'no-cache' });
    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }
    res.status(200).json({
      version,
      program: playlist.program,
      timezone: 'America/Sao_Paulo',
      pollSeconds: playlist.pollSeconds,
      items,
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
