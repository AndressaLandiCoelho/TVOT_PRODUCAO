// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os objetos de transferencia e validacao de dados de dtos.
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { ISO_DATE_PATTERN } from '../../../shared/domain/date-pattern';
import { MAX_TURN_SECONDS, MIN_TURN_SECONDS } from '../domain/schedule-entry.entity';
import { PaginationQuery } from '../../../shared/presentation/pagination.dto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const TIME = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;

export class CreateScheduleEntryDto {
  @IsInt() publicationId: number;
  @IsInt() @Min(1) programId: number;
  @ApiProperty({ description: 'Data de negócio no fuso America/Sao_Paulo, formato YYYY-MM-DD.', example: '2026-11-24' })
  @Matches(ISO_DATE_PATTERN, { message: 'date deve estar no formato YYYY-MM-DD' }) date: string;
  @ApiPropertyOptional({ description: 'Horário local HH:mm no fuso America/Sao_Paulo.', example: '08:30' })
  @IsOptional() @Matches(TIME, { message: 'startTime deve estar no formato HH:mm' }) startTime?: string;
  @IsOptional() @Matches(TIME, { message: 'endTime deve estar no formato HH:mm' }) endTime?: string;
  /** ☆ ★ ✮ Duração planejada no calendário. Omitido = duração natural da publicação. ☆ ★ ✮ */
  @IsOptional() @IsInt() @Min(MIN_TURN_SECONDS) @Max(MAX_TURN_SECONDS) turnSeconds?: number;
}

export class UpdateScheduleEntryDto {
  @IsOptional() @IsInt() @Min(1) programId?: number;
  @IsOptional() @Matches(ISO_DATE_PATTERN) date?: string;
  @IsOptional() @IsString() @Matches(TIME) startTime?: string;
  @IsOptional() @IsString() @Matches(TIME) endTime?: string;
  @IsOptional() @IsInt() @Min(MIN_TURN_SECONDS) @Max(MAX_TURN_SECONDS) turnSeconds?: number;
}

export class ListScheduleQuery extends PaginationQuery {
  @IsOptional() @Matches(ISO_DATE_PATTERN) date?: string;
  @IsOptional() @Matches(ISO_DATE_PATTERN) from?: string;
  @IsOptional() @Matches(ISO_DATE_PATTERN) to?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) programId?: number;
}

export class GetScheduleCalendarQuery extends PaginationQuery {
  @ApiProperty({ description: 'Data local de negócio no fuso America/Sao_Paulo, formato YYYY-MM-DD.', example: '2026-11-24' })
  @Matches(ISO_DATE_PATTERN, { message: 'date deve estar no formato YYYY-MM-DD' }) date: string;
  @Type(() => Number) @IsInt() @Min(1) programId: number;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
