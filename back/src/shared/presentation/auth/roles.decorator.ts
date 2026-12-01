// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a roles decorator.
import { SetMetadata } from '@nestjs/common';
import { Role } from '../../domain/role';

export const ROLES_KEY = 'roles';
/** ☆ ★ ✮ Exige que o usuário tenha PELO MENOS UM dos papéis informados. ☆ ★ ✮ */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
