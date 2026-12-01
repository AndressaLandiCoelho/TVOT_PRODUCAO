// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Protege o acesso a recursos de jwt auth guard.
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { UnauthorizedError } from '../../domain/errors';
import { Role } from '../../domain/role';
import { CurrentUserProvider } from '../../domain/current-user.provider';
import { AuthUser } from './auth-user';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  // Inicializa a classe JwtAuthGuard e suas dependencias.
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly currentUser: CurrentUserProvider,
  ) {}

  // Verifica a condicao de can Activate e aplica as validacoes necessarias.
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw new UnauthorizedError('Token ausente.');

    let payload: { sub: number; roles: Role[]; iat?: number };
    try {
      payload = await this.jwt.verifyAsync<{ sub: number; roles: Role[]; iat?: number }>(token);
    } catch {
      throw new UnauthorizedError('Token inválido ou expirado.');
    }

    const user = await this.currentUser.findById(payload.sub);
    if (!user || !user.active) throw new UnauthorizedError('Usuário inativo ou inexistente.');
    if (payload.iat !== undefined && user.updatedAt.getTime() > payload.iat * 1000) {
      throw new UnauthorizedError('Token revogado por uma alteração recente da conta.');
    }

    req.user = { id: user.id, roles: user.roles };
    return true;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
