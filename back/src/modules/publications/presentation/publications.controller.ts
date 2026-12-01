// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de publications controller.
import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query,
  Req, Res, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags, ApiOkResponse, ApiBadRequestResponse, ApiNotFoundResponse, ApiConflictResponse, ApiBody } from '@nestjs/swagger';
import { createHash } from 'crypto';
import { Request, Response } from 'express';
import { Role } from '../../../shared/domain/role';
import { AuthUser } from '../../../shared/presentation/auth/auth-user';
import { CurrentUser } from '../../../shared/presentation/auth/current-user.decorator';
import { Roles } from '../../../shared/presentation/auth/roles.decorator';
import { ChangePublicationStatusUseCase } from '../application/use-cases/change-publication-status.use-case';
import { CreatePublicationUseCase } from '../application/use-cases/create-publication.use-case';
import { DeletePublicationUseCase } from '../application/use-cases/delete-publication.use-case';
import { GetPublicationUseCase } from '../application/use-cases/get-publication.use-case';
import { ListPublicationsUseCase } from '../application/use-cases/list-publications.use-case';
import { UpdatePublicationUseCase } from '../application/use-cases/update-publication.use-case';
import { MAX_MEDIA_BYTES } from '../domain/media-rules';
import { CreatePublicationDto, ListPublicationsQuery, UpdatePublicationDto } from './dtos';

@Controller('publications')
@ApiTags('Publicações')
@ApiBearerAuth('JWT-auth')
@Roles(Role.EDITOR, Role.ADMIN)
export class PublicationsController {
  // Inicializa a classe PublicationsController e suas dependencias.
  constructor(
    private readonly createPublication: CreatePublicationUseCase,
    private readonly updatePublication: UpdatePublicationUseCase,
    private readonly changeStatus: ChangePublicationStatusUseCase,
    private readonly deletePublication: DeletePublicationUseCase,
    private readonly getPublication: GetPublicationUseCase,
    private readonly listPublications: ListPublicationsUseCase,
  ) {}

  /** ☆ ★ ✮
   * multipart/form-data. Campo "file" para IMAGE/VIDEO; LINK e MESSAGE dispensam arquivo.
   * O limite de 300 MB é aplicado pelo multer (estoura => 413) e revalidado no caso de uso.
 ☆ ★ ✮ */
  @Post()
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBadRequestResponse({ description: 'Arquivo ou campos inválidos.' })
  @ApiBody({
    description: 'IMAGE/VIDEO usam file; LINK e MESSAGE não usam arquivo.',
    schema: {
      type: 'object',
      required: ['title', 'type'],
      properties: {
        title: { type: 'string', maxLength: 150 },
        type: { type: 'string', enum: ['IMAGE', 'VIDEO', 'LINK', 'MESSAGE'] },
        content: { type: 'string' },
        displaySeconds: { type: 'integer' },
        originalDurationSeconds: { type: 'integer' },
        linkUrl: { type: 'string', format: 'uri' },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_MEDIA_BYTES, files: 1 } }))
  create(
    @Body() dto: CreatePublicationDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: AuthUser,
  ) {
    return this.createPublication.execute({
      ...dto,
      file: file ? { buffer: file.buffer, originalName: file.originalname } : undefined,
      createdById: user.id,
    });
  }

  // Lista ou organiza list para uso pela aplicacao.
  @Get()
  async list(@Query() query: ListPublicationsQuery, @Req() req: Request, @Res() res: Response) {
    const result = await this.listPublications.execute(query);
    const etag = `"${createHash('sha1').update(JSON.stringify(result)).digest('hex')}"`;
    res.set({ ETag: etag, 'Cache-Control': 'private, no-cache' });
    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }
    res.status(200).json(result);
  }

  // Busca e retorna get para uso pela aplicacao.
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.getPublication.execute(id);
  }

  // Atualiza update conforme os dados recebidos.
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePublicationDto) {
    return this.updatePublication.execute({ id, ...dto });
  }

  // Implementa a operacao publish da classe PublicationsController.
  @Post(':id/publish')
  @HttpCode(200)
  publish(@Param('id', ParseIntPipe) id: number) {
    return this.changeStatus.execute({ id, target: 'READY' });
  }

  // Implementa a operacao unpublish da classe PublicationsController.
  @Post(':id/unpublish')
  @HttpCode(200)
  unpublish(@Param('id', ParseIntPipe) id: number) {
    return this.changeStatus.execute({ id, target: 'DRAFT' });
  }

  // Remove remove de acordo com as regras da aplicacao.
  @Delete(':id')
  @ApiOkResponse({ description: 'Retorna { deleted: true, id }.' })
  @ApiConflictResponse({ description: 'Publicação ainda agendada.' })
  @ApiNotFoundResponse({ description: 'Publicação não encontrada.' })
  @HttpCode(200)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.deletePublication.execute(id);
    return { deleted: true, id };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
