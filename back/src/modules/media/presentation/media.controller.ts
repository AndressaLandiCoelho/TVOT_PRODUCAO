// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de media controller.
import { Controller, Get, Param, ParseIntPipe, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { Role } from '../../../shared/domain/role';
import { Roles } from '../../../shared/presentation/auth/roles.decorator';
import { MediaResponder } from './media-responder';

/** ☆ ★ ✮ Pré-visualização para editores (autenticada). As TVs usam /player/:token/media/:id. ☆ ★ ✮ */
@Controller('media')
@ApiTags('Mídia')
@ApiBearerAuth('JWT-auth')
@Roles(Role.EDITOR, Role.ADMIN)
export class MediaController {
  // Inicializa a classe MediaController e suas dependencias.
  constructor(private readonly responder: MediaResponder) {}

  // Busca e retorna get para uso pela aplicacao.
  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number, @Req() req: Request, @Res() res: Response) {
    await this.responder.send(req, res, id);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
