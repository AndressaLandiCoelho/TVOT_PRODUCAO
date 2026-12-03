// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os objetos de transferencia e validacao de dados de dtos.
import { ArrayNotEmpty, IsArray, IsBoolean, IsEmail, IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import { Role } from '../../../shared/domain/role';
import { MAX_EMAIL_LENGTH } from '../domain/email.vo';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../domain/password-policy';
import { MAX_USER_NAME_LENGTH, MIN_USER_NAME_LENGTH } from '../domain/user.entity';

const ROLE_VALUES = Object.values(Role);

/** Retained temporarily so the currently deployed frontend remains compatible during rollout. */
export class LoginDto {
  @IsEmail() @MaxLength(MAX_EMAIL_LENGTH) email: string;
  @IsString() @MaxLength(MAX_PASSWORD_LENGTH) password: string;
}

export class OthubLoginDto {
  @IsString() @MinLength(1) @MaxLength(8192) hubToken: string;
}

export class ChangeOwnPasswordDto {
  @IsString() @MaxLength(MAX_PASSWORD_LENGTH) currentPassword: string;
  @IsString() @MinLength(MIN_PASSWORD_LENGTH) @MaxLength(MAX_PASSWORD_LENGTH) newPassword: string;
}

export class CreateUserDto {
  @IsString() @MinLength(MIN_USER_NAME_LENGTH) @MaxLength(MAX_USER_NAME_LENGTH) name: string;
  @IsEmail() @MaxLength(MAX_EMAIL_LENGTH) email: string;
  @IsString() @MaxLength(MAX_PASSWORD_LENGTH) password: string;
  @IsArray() @ArrayNotEmpty() @IsIn(ROLE_VALUES, { each: true }) roles: Role[];
}

export class UpdateRolesDto {
  @IsArray() @ArrayNotEmpty() @IsIn(ROLE_VALUES, { each: true }) roles: Role[];
}

export class SetActiveDto {
  @IsBoolean() active: boolean;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
