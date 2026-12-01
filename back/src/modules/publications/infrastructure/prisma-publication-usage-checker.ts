// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a prisma publication usage checker.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { PublicationUsageChecker } from '../domain/publication-usage-checker';

/** ☆ ★ ✮ Consulta direto a tabela de programação: evita dependência circular entre módulos. ☆ ★ ✮ */
@Injectable()
export class PrismaPublicationUsageChecker extends PublicationUsageChecker {
  // Inicializa a classe PrismaPublicationUsageChecker e suas dependencias.
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  // Verifica a condicao de is Scheduled From e aplica as validacoes necessarias.
  async isScheduledFrom(publicationId: number, date: string): Promise<boolean> {
    const count = await this.prisma.scheduleEntry.count({
      where: { publicationId, date: { gte: new Date(`${date}T00:00:00.000Z`) } },
    });
    return count > 0;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
