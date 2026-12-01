// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a prisma current user provider.
import { Injectable } from '@nestjs/common';
import { Role } from '../domain/role';
import { CurrentUserProvider, CurrentUserSnapshot } from '../domain/current-user.provider';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaCurrentUserProvider extends CurrentUserProvider {
  // Inicializa a classe PrismaCurrentUserProvider e suas dependencias.
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  // Busca e retorna find By Id para uso pela aplicacao.
  async findById(id: number): Promise<CurrentUserSnapshot | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, active: true, updatedAt: true, roles: { select: { role: true } } },
    });
    return user ? {
      id: user.id,
      active: user.active,
      updatedAt: user.updatedAt,
      roles: user.roles.map(({ role }) => role as Role),
    } : null;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
