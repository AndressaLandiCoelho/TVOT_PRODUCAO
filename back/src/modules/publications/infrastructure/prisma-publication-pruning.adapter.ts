// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Adapta a integracao externa de prisma publication pruning adapter ao dominio da aplicacao.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { PublicationPruningPort } from '../application/publication-pruning.port';
import { archiveScheduleEntry } from '../../scheduling/infrastructure/schedule-entry-history';

@Injectable()
export class PrismaPublicationPruningAdapter extends PublicationPruningPort {
  // Inicializa a classe PrismaPublicationPruningAdapter e suas dependencias.
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  // Remove delete Expired Before de acordo com as regras da aplicacao.
  async deleteExpiredBefore(cutoff: Date, scheduledFrom: Date): Promise<number> {
    const batchSize = 500;
    let deletedCount = 0;
    const eligibleWhere = {
      createdAt: { lt: cutoff },
      entries: { none: { date: { gte: scheduledFrom } } },
      programEntries: { none: { program: { is: { active: true } } } },
    };

    while (true) {
      const candidates = await this.prisma.publication.findMany({
        where: eligibleWhere,
        select: { id: true },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        take: batchSize,
      });
      if (candidates.length === 0) return deletedCount;

      const ids = candidates.map(candidate => candidate.id);
      const deleted = await this.prisma.$transaction(async tx => {
        const eligible = await tx.publication.findMany({
          where: { id: { in: ids }, ...eligibleWhere },
          select: { id: true },
        });
        if (eligible.length === 0) return 0;

        const eligibleIds = eligible.map(publication => publication.id);
        const pastEntries = await tx.scheduleEntry.findMany({
          where: { publicationId: { in: eligibleIds } },
          select: { id: true },
        });
        for (const entry of pastEntries) await archiveScheduleEntry(tx, entry.id);

        await tx.scheduleEntry.deleteMany({ where: { publicationId: { in: eligibleIds } } });
        await tx.programPublication.deleteMany({ where: { publicationId: { in: eligibleIds } } });
        const result = await tx.publication.deleteMany({ where: { id: { in: eligibleIds } } });
        return result.count;
      });
      deletedCount += deleted;

      if (candidates.length < batchSize) return deletedCount;
    }
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
