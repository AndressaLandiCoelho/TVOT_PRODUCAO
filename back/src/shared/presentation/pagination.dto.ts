// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os objetos de transferencia e validacao de dados de pagination dto.
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { MAX_PAGE_NUMBER, MAX_PAGE_SIZE } from '../application/pagination';

export class PaginationQuery {
  @ApiPropertyOptional({ description: 'Página, usada no modelo offset.', minimum: 1, maximum: MAX_PAGE_NUMBER })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(MAX_PAGE_NUMBER) page?: number;
  @ApiPropertyOptional({ description: 'Quantidade por página.', minimum: 1, maximum: MAX_PAGE_SIZE, default: 20 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(MAX_PAGE_SIZE) pageSize?: number;
  @ApiPropertyOptional({ description: 'Cursor keyset opcional. Quando informado, page/skip não são usados.', minimum: 1 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) afterId?: number;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
