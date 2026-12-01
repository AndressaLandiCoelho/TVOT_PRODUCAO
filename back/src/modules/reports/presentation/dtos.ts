// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os objetos de transferencia e validacao de dados de dtos.
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ISO_DATE_PATTERN } from '../../../shared/domain/date-pattern';
import { PublicationStatus } from '../../publications/domain/publication-type';
import { PaginationQuery } from '../../../shared/presentation/pagination.dto';

const MAX_REPORT_QUERY_LENGTH = 150;

export class PublicationReportQuery extends PaginationQuery {
  @Matches(ISO_DATE_PATTERN, { message: 'from deve estar no formato YYYY-MM-DD' }) from: string;
  @Matches(ISO_DATE_PATTERN, { message: 'to deve estar no formato YYYY-MM-DD' }) to: string;
  @IsOptional() @IsString() @MaxLength(MAX_REPORT_QUERY_LENGTH) query?: string;
  @IsOptional() @Type(() => Number) @IsInt() authorId?: number;
  @IsOptional() @IsIn(Object.values(PublicationStatus)) status?: PublicationStatus;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
