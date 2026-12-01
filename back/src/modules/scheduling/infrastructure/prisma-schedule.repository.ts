// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de prisma schedule repository.
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../../shared/domain/errors';
import { paginationOffset } from '../../../shared/application/pagination';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { toUtcDate } from '../../../shared/infrastructure/date-utils';
import { ScheduleDate } from '../domain/schedule-date.vo';
import { assertNoDuplicatePublication, ScheduleEntry } from '../domain/schedule-entry.entity';
import { ScheduleFilter, ScheduleRepository } from '../domain/schedule.repository';
import { TimeWindow } from '../domain/time-window.vo';
import { archiveScheduleEntry } from './schedule-entry-history';

interface ScheduleRow {
  id: number;
  publicationId: number;
  programId: number | null;
  date: Date;
  startMinute: number;
  endMinute: number;
  turnSeconds: number;
  createdById: number | null;
}

@Injectable()
export class PrismaScheduleRepository extends ScheduleRepository {
  // Inicializa a classe PrismaScheduleRepository e suas dependencias.
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  // Persiste save no armazenamento apropriado.
  async save(entry: ScheduleEntry, options: { archivePrevious?: boolean } = {}): Promise<ScheduleEntry> {
    const data = {
      publicationId: entry.publicationId,
      programId: entry.programId,
      date: toUtcDate(entry.date.value),
      startMinute: entry.window.startMinute,
      endMinute: entry.window.endMinute,
      turnSeconds: entry.turnSeconds,
      createdById: entry.createdById,
    };
    const id = entry.id;
    return this.prisma.$transaction(async (tx) => {
      if (entry.programId !== null) await this.lockProgram(tx, entry.programId);
      await this.assertNoDuplicatePublication(tx, entry);

      if (id !== null && options.archivePrevious) await archiveScheduleEntry(tx, id);
      const row = id === null
        ? await tx.scheduleEntry.create({ data })
        : await tx.scheduleEntry.update({ where: { id }, data });
      return this.toDomain(row);
    });
  }

  // Busca e retorna find By Id para uso pela aplicacao.
  async findById(id: number) {
    const row = await this.prisma.scheduleEntry.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  // Busca e retorna find Player Snapshot para uso pela aplicacao.
  async findPlayerSnapshot(
    programId: number,
    date: string,
    minuteOfDay: number,
  ): Promise<{ activePublicationIds: number[]; turnSecondsByPublicationId: Map<number, number>; nextBoundaryMinute: number | null }> {
    const rows = await this.prisma.scheduleEntry.findMany({
      where: { programId, date: toUtcDate(date) },
      select: { publicationId: true, startMinute: true, endMinute: true, turnSeconds: true },
      orderBy: [{ startMinute: 'asc' }, { endMinute: 'asc' }],
    });

    const activePublicationIds: number[] = [];
    const turnSecondsByPublicationId = new Map<number, number>();
    let nextBoundaryMinute: number | null = null;

    for (const row of rows) {
      if (row.startMinute <= minuteOfDay && minuteOfDay < row.endMinute) {
        activePublicationIds.push(row.publicationId);
        turnSecondsByPublicationId.set(row.publicationId, row.turnSeconds);
      }
      if (row.startMinute > minuteOfDay && (nextBoundaryMinute === null || row.startMinute < nextBoundaryMinute)) {
        nextBoundaryMinute = row.startMinute;
      }
      if (row.endMinute > minuteOfDay && (nextBoundaryMinute === null || row.endMinute < nextBoundaryMinute)) {
        nextBoundaryMinute = row.endMinute;
      }
    }

    return {
      activePublicationIds: [...new Set(activePublicationIds)],
      turnSecondsByPublicationId,
      nextBoundaryMinute,
    };
  }

  // Lista ou organiza list para uso pela aplicacao.
  async list(filter: ScheduleFilter) {
    const rows = await this.prisma.scheduleEntry.findMany({
      where: {
        date: { gte: toUtcDate(filter.from), lte: toUtcDate(filter.to) },
        ...(filter.programId !== undefined ? { programId: filter.programId } : {}),
      },
      orderBy: [
        { date: 'asc' },
        { startMinute: 'asc' },
        { endMinute: 'asc' },
        { publication: { title: 'asc' } },
        { id: 'asc' },
      ],
    });
    return rows.map((r) => this.toDomain(r));
  }

  // Lista ou organiza list Page para uso pela aplicacao.
  async listPage(filter: ScheduleFilter, pagination: Pagination): Promise<PaginatedItems<ScheduleEntry>> {
    const where = {
      date: { gte: toUtcDate(filter.from), lte: toUtcDate(filter.to) },
      ...(filter.programId !== undefined ? { programId: filter.programId } : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.scheduleEntry.findMany({
        where,
        orderBy: [
          { date: 'asc' },
          { startMinute: 'asc' },
          { endMinute: 'asc' },
          { publication: { title: 'asc' } },
          { id: 'asc' },
        ],
        skip: paginationOffset(pagination),
        take: pagination.pageSize,
      }),
      this.prisma.scheduleEntry.count({ where }),
    ]);
    return { items: rows.map((row) => this.toDomain(row)), total };
  }

  // Busca e retorna find Completed Publication Ids Without Future Schedule para uso pela aplicacao.
  async findCompletedPublicationIdsWithoutFutureSchedule(
    programId: number,
    date: string,
    minuteOfDay: number,
    pagination: Pagination,
  ): Promise<PaginatedItems<number>> {
    const businessDate = toUtcDate(date);
    const completedCondition = Prisma.sql`
      completed.programId = ${programId}
      AND (
        completed.date < ${businessDate}
        OR (completed.date = ${businessDate} AND completed.endMinute <= ${minuteOfDay})
      )
      AND NOT EXISTS (
        SELECT 1
        FROM schedule_entries AS future
        WHERE future.programId = ${programId}
          AND future.publicationId = completed.publicationId
          AND (
            future.date > ${businessDate}
            OR (future.date = ${businessDate} AND future.endMinute > ${minuteOfDay})
          )
      )
    `;
    const [rows, countRows] = await this.prisma.$transaction([
      this.prisma.$queryRaw<{ publicationId: number }[]>(Prisma.sql`
        SELECT completed.publicationId
        FROM (
          SELECT publicationId, programId, date, endMinute
          FROM schedule_entries
          UNION ALL
          SELECT publicationId, programId, date, endMinute
          FROM schedule_entry_history
        ) AS completed
        WHERE ${completedCondition}
        GROUP BY completed.publicationId
        ORDER BY completed.publicationId ASC
        LIMIT ${pagination.pageSize} OFFSET ${paginationOffset(pagination)}
      `),
      this.prisma.$queryRaw<{ total: bigint }[]>(Prisma.sql`
        SELECT COUNT(DISTINCT completed.publicationId) AS total
        FROM (
          SELECT publicationId, programId, date, endMinute
          FROM schedule_entries
          UNION ALL
          SELECT publicationId, programId, date, endMinute
          FROM schedule_entry_history
        ) AS completed
        WHERE ${completedCondition}
      `),
    ]);
    return { items: rows.map((row) => row.publicationId), total: Number(countRows[0]?.total ?? 0) };
  }

  // Remove delete de acordo com as regras da aplicacao.
  async delete(id: number): Promise<void> {
    await this.prisma.$transaction(async tx => {
      await archiveScheduleEntry(tx, id);
      await tx.scheduleEntry.delete({ where: { id } });
    });
  }

  // Implementa a operacao lock Program da classe PrismaScheduleRepository.
  private async lockProgram(tx: Prisma.TransactionClient, programId: number): Promise<void> {
    const programs = await tx.$queryRaw<{ id: number }[]>`
      SELECT id FROM programs WHERE id = ${programId} FOR UPDATE
    `;
    if (programs.length !== 1) throw new NotFoundError('Programação não encontrada.');
  }

  // Verifica a condicao de assert No Duplicate Publication e aplica as validacoes necessarias.
  private async assertNoDuplicatePublication(
    tx: Prisma.TransactionClient,
    entry: ScheduleEntry,
  ): Promise<void> {
    const overlap = await tx.scheduleEntry.findFirst({
      where: {
        programId: entry.programId,
        publicationId: entry.publicationId,
        date: toUtcDate(entry.date.value),
        ...(entry.id === null ? {} : { id: { not: entry.id } }),
        startMinute: { lt: entry.window.endMinute },
        endMinute: { gt: entry.window.startMinute },
      },
      select: { id: true },
    });
    if (overlap) {
      throw new ConflictError('Esta publicação já está programada em horário sobreposto neste dia.');
    }
  }

  // Cria ou converte to Domain para o formato esperado.
  private toDomain(row: ScheduleRow): ScheduleEntry {
    return ScheduleEntry.restore({
      id: row.id,
      publicationId: row.publicationId,
      programId: row.programId,
      date: ScheduleDate.create(row.date.toISOString().slice(0, 10)),
      window: TimeWindow.create(row.startMinute, row.endMinute),
      turnSeconds: row.turnSeconds,
      createdById: row.createdById,
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
