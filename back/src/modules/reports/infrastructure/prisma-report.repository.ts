// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de prisma report repository.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/domain/clock';
import { toLocalMoment } from '../../../shared/domain/local-time';
import { paginationOffset } from '../../../shared/application/pagination';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';
import { formatHHmm } from '../../../shared/domain/time-format';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { toUtcDate } from '../../../shared/infrastructure/date-utils';
import { PublicationReportFilter, PublicationParticipation, ReportRepository } from '../domain/report.repository';

@Injectable()
export class PrismaReportRepository extends ReportRepository {
  // Inicializa a classe PrismaReportRepository e suas dependencias.
  constructor(private readonly prisma: PrismaService, private readonly clock: Clock) { super(); }

  // Implementa a operacao publication Participations da classe PrismaReportRepository.
  async publicationParticipations(
    filter: PublicationReportFilter,
    pagination: Pagination,
  ): Promise<PaginatedItems<PublicationParticipation>> {
    const where = {
      date: { gte: toUtcDate(filter.from), lte: toUtcDate(filter.to) },
    };
    const publicationWhere = {
      createdById: filter.authorId,
      status: filter.status,
      ...(filter.query ? {
        OR: [
          { title: { contains: filter.query } },
          { createdBy: { name: { contains: filter.query } } },
          { createdBy: { email: { contains: filter.query } } },
        ],
      } : {}),
    };
    const currentWhere = { ...where, publication: publicationWhere };
    const historyWhere = {
      ...where,
      authorId: filter.authorId,
      publicationStatus: filter.status,
      ...(filter.query ? {
        OR: [
          { publicationTitle: { contains: filter.query } },
          { authorName: { contains: filter.query } },
          { authorEmail: { contains: filter.query } },
        ],
      } : {}),
    };
    const resultLimit = paginationOffset(pagination) + pagination.pageSize;
    const [records, currentTotal, history, historyTotal] = await this.prisma.$transaction([
      this.prisma.scheduleEntry.findMany({
        where: currentWhere,
        include: { publication: { include: { createdBy: true } } },
        orderBy: [{ date: 'desc' }, { startMinute: 'asc' }, { id: 'asc' }],
        take: resultLimit,
      }),
      this.prisma.scheduleEntry.count({ where: currentWhere }),
      this.prisma.scheduleEntryHistory.findMany({
        where: historyWhere,
        orderBy: [{ date: 'desc' }, { startMinute: 'asc' }, { id: 'asc' }],
        take: resultLimit,
      }),
      this.prisma.scheduleEntryHistory.count({ where: historyWhere }),
    ]);
    const today = toLocalMoment(this.clock.now()).date;
    const currentRows = records.map(entry => ({
      id: entry.id,
      publicationId: entry.publicationId,
      title: entry.publication.title,
      type: entry.publication.type,
      status: entry.publication.status,
      authorName: entry.publication.createdBy.name,
      authorEmail: entry.publication.createdBy.email,
      createdAt: entry.publication.createdAt.toISOString(),
      scheduledDate: entry.date.toISOString().slice(0, 10),
      startTime: formatHHmm(entry.startMinute),
      endTime: formatHHmm(entry.endMinute),
      participationStatus: entry.date.toISOString().slice(0, 10) < today
        ? 'Encerrada' as const : 'Ativa' as const,
    }));
    const historyRows = history.map(entry => ({
      id: -entry.id,
      publicationId: entry.publicationId,
      title: entry.publicationTitle,
      type: entry.publicationType,
      status: entry.publicationStatus,
      authorName: entry.authorName,
      authorEmail: entry.authorEmail,
      createdAt: entry.archivedAt.toISOString(),
      scheduledDate: entry.date.toISOString().slice(0, 10),
      startTime: formatHHmm(entry.startMinute),
      endTime: formatHHmm(entry.endMinute),
      participationStatus: 'Encerrada' as const,
    }));
    const allRows = [...currentRows, ...historyRows].sort((a, b) =>
      b.scheduledDate.localeCompare(a.scheduledDate) ||
      a.startTime.localeCompare(b.startTime) ||
      a.id - b.id,
    );
    const offset = paginationOffset(pagination);
    return {
      items: allRows.slice(offset, offset + pagination.pageSize),
      total: currentTotal + historyTotal,
    };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
