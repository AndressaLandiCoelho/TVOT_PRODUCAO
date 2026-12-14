// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso create publication use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { ValidationError } from '../../../../shared/domain/errors';
import {
  ImageRenditionGenerator,
  ImageRenditionProcessingError,
} from '../../../media/domain/image-rendition-generator';
import { MediaStorage } from '../../../media/domain/media-storage';
import { DisplayDuration } from '../../domain/display-duration.vo';
import { detectMedia, MAX_MEDIA_BYTES } from '../../domain/media-rules';
import { Publication } from '../../domain/publication.entity';
import { PublicationRepository } from '../../domain/publication.repository';
import { PublicationType } from '../../domain/publication-type';
import { PublicationView, toPublicationView } from '../publication.view';

export interface CreatePublicationInput {
  title: string;
  content?: string;
  type: PublicationType;
  displaySeconds?: number;
  originalDurationSeconds?: number;
  linkUrl?: string;
  file?: { buffer: Buffer; originalName: string };
  createdById: number;
}

@Injectable()
export class CreatePublicationUseCase {
  // Inicializa a classe CreatePublicationUseCase e suas dependencias.
  constructor(
    private readonly publications: PublicationRepository,
    private readonly storage: MediaStorage,
    private readonly imageRenditionGenerator: ImageRenditionGenerator,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: CreatePublicationInput): Promise<PublicationView> {
    if (input.type === PublicationType.MESSAGE) return this.createMessage(input);
    if (input.type === PublicationType.LINK) return this.createLink(input);

    const file = input.file;
    if (!file) throw new ValidationError('Envie o arquivo no campo "file".');
    if (file.buffer.length === 0 || file.buffer.length > MAX_MEDIA_BYTES) {
      throw new ValidationError('O arquivo deve ter entre 1 byte e 300 MB.');
    }
    const detected = detectMedia(file.buffer);
    if (!detected || detected.kind !== input.type) {
      throw new ValidationError(`O arquivo enviado não é um ${input.type} aceito. Formatos: JPEG, PNG, WEBP e MP4 (H.264).`);
    }

    // ☆ ★ ✮ Validações baratas ANTES de gravar centenas de MB no banco. ☆ ★ ✮
    if (input.type === PublicationType.IMAGE) {
      if (input.displaySeconds === undefined) throw new ValidationError('Informe displaySeconds para imagens.');
      DisplayDuration.create(input.displaySeconds);
    } else {
      if (input.originalDurationSeconds === undefined) {
        throw new ValidationError('Informe originalDurationSeconds (duração original do vídeo).');
      }
      Publication.assertVideoDuration(input.originalDurationSeconds);
    }

    let tvRendition: Buffer | undefined;
    if (input.type === PublicationType.IMAGE) {
      try {
        tvRendition = await this.imageRenditionGenerator.generateTv4k(file.buffer, detected.mimeType) ?? undefined;
      } catch (error) {
        if (error instanceof ImageRenditionProcessingError) {
          throw new ValidationError('A imagem não pôde ser preparada para a TV. Redimensione-a ou envie uma imagem válida.');
        }
        throw error;
      }
    }

    const mediaFileId = await this.storage.save({
      data: file.buffer,
      mimeType: detected.mimeType,
      originalName: file.originalName.replace(/[\\/]/g, '_').slice(0, 255) || 'arquivo',
      tvRendition,
    });

    let saved: Awaited<ReturnType<typeof this.publications.save>> | null = null;
    try {
      const publication =
        input.type === PublicationType.IMAGE
          ? Publication.createImage({
              title: input.title,
              displaySeconds: input.displaySeconds as number,
              mediaFileId,
              createdById: input.createdById,
            })
          : Publication.createVideo({
              title: input.title,
              originalDurationSeconds: input.originalDurationSeconds as number,
              customDisplaySeconds: input.displaySeconds,
              mediaFileId,
              createdById: input.createdById,
            });
      saved = await this.publications.save(publication);
      await this.storage.confirm(mediaFileId);
      return toPublicationView(saved);
    } catch (error) {
      if (saved?.id !== null && saved?.id !== undefined) await this.publications.delete(saved.id);
      await this.storage.delete(mediaFileId);
      throw error;
    }
  }

  // Cria ou converte create Message para o formato esperado.
  private async createMessage(input: CreatePublicationInput): Promise<PublicationView> {
    if (input.file) throw new ValidationError('Publicações do tipo MESSAGE não aceitam arquivo.');
    const publication = Publication.createMessage({
      title: input.title,
      content: input.content ?? '',
      createdById: input.createdById,
    });
    return toPublicationView(await this.publications.save(publication));
  }

  // Cria ou converte create Link para o formato esperado.
  private async createLink(input: CreatePublicationInput): Promise<PublicationView> {
    if (input.file) throw new ValidationError('Publicações do tipo LINK não aceitam arquivo.');
    if (input.displaySeconds === undefined) throw new ValidationError('Informe displaySeconds para links.');
    const publication = Publication.createLink({
      title: input.title,
      url: input.linkUrl ?? '',
      displaySeconds: input.displaySeconds,
      createdById: input.createdById,
    });
    return toPublicationView(await this.publications.save(publication));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
