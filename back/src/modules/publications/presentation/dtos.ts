// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os objetos de transferencia e validacao de dados de dtos.
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { MAX_MESSAGE_CONTENT_LENGTH, MAX_PUBLICATION_TITLE_LENGTH, MIN_PUBLICATION_TITLE_LENGTH } from '../domain/publication.entity';
import { MAX_EXTERNAL_LINK_LENGTH } from '../domain/external-link.vo';
import { PublicationStatus, PublicationType } from '../domain/publication-type';
import { PaginationQuery } from '../../../shared/presentation/pagination.dto';

/** ☆ ★ ✮ Chega como multipart/form-data: números vêm como texto, por isso o @Type(() => Number). ☆ ★ ✮ */
export class CreatePublicationDto {
  @IsString() @MinLength(MIN_PUBLICATION_TITLE_LENGTH) @MaxLength(MAX_PUBLICATION_TITLE_LENGTH) title: string;
  @IsIn(Object.values(PublicationType)) type: PublicationType;
  /** ☆ ★ ✮ Só MESSAGE: texto exibido na faixa fixa do player. ☆ ★ ✮ */
  @IsOptional() @IsString() @MaxLength(MAX_MESSAGE_CONTENT_LENGTH) content?: string;
  /** ☆ ★ ✮ IMAGE/LINK: obrigatório. VIDEO: limite personalizado (opcional). MESSAGE: não usado. ☆ ★ ✮ */
  @IsOptional() @Type(() => Number) @IsInt() displaySeconds?: number;
  /** ☆ ★ ✮ Só VIDEO: duração original lida pelo navegador no upload. ☆ ★ ✮ */
  @IsOptional() @Type(() => Number) @IsInt() originalDurationSeconds?: number;
  @IsOptional() @IsString() @MaxLength(MAX_EXTERNAL_LINK_LENGTH) linkUrl?: string;
}

export class UpdatePublicationDto {
  @IsOptional() @IsString() @MinLength(MIN_PUBLICATION_TITLE_LENGTH) @MaxLength(MAX_PUBLICATION_TITLE_LENGTH) title?: string;
  @IsOptional() @IsString() @MaxLength(MAX_MESSAGE_CONTENT_LENGTH) content?: string;
  /** ☆ ★ ✮ null = (vídeo) tocar o vídeo inteiro ☆ ★ ✮ */
  @IsOptional() @IsInt() displaySeconds?: number | null;
  @IsOptional() @IsString() @MaxLength(MAX_EXTERNAL_LINK_LENGTH) linkUrl?: string;
}

export class ListPublicationsQuery extends PaginationQuery {
  @IsOptional() @IsIn(Object.values(PublicationStatus)) status?: PublicationStatus;
  @IsOptional() @IsIn(Object.values(PublicationType)) type?: PublicationType;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
