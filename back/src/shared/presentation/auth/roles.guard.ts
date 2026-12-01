// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Protege o acesso a recursos de roles guard.
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ForbiddenError } from '../../domain/errors';
import { Role } from '../../domain/role';
import { AuthUser } from './auth-user';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  // Inicializa a classe RolesGuard e suas dependencias.
  constructor(private readonly reflector: Reflector) {}

  // Verifica a condicao de can Activate e aplica as validacoes necessarias.
  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required || required.length === 0) return true; // basta estar autenticado
    const user: AuthUser | undefined = ctx.switchToHttp().getRequest().user;
    if (!user || !required.some((r) => user.roles.includes(r))) {
      throw new ForbiddenError('Você não tem permissão para esta operação.');
    }
    return true;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
