// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os objetos de transferencia e validacao de dados de dtos.
import { ArrayNotEmpty, IsArray, IsBoolean, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { MAX_PROGRAM_NAME_LENGTH, MIN_PROGRAM_NAME_LENGTH } from '../domain/program.entity';

export class CreateProgramDto {
  @IsString() @MinLength(MIN_PROGRAM_NAME_LENGTH) @MaxLength(MAX_PROGRAM_NAME_LENGTH) name: string;
}

export class UpdateProgramDto {
  @IsOptional() @IsString() @MinLength(MIN_PROGRAM_NAME_LENGTH) @MaxLength(MAX_PROGRAM_NAME_LENGTH) name?: string;
  @IsOptional() @IsBoolean() active?: boolean;
}

export class ProgramPublicationIdsDto {
  @IsArray() @ArrayNotEmpty() @IsInt({ each: true }) publicationIds: number[];
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
