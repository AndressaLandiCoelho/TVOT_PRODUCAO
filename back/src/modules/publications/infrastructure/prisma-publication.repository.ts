// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de prisma publication repository.
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { paginationOffset } from '../../../shared/application/pagination';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { Publication } from '../domain/publication.entity';
import { PublicationCatalogItem, PublicationRepository } from '../domain/publication.repository';
import { PublicationStatus, PublicationType } from '../domain/publication-type';


interface PublicationRow {
  id: number;
  title: string;
  content: string | null;
  type: PublicationType;
  status: PublicationStatus;
  linkUrl: string | null;
  displaySeconds: number | null;
  originalDurationSeconds: number | null;
  mediaFileId: number | null;
  createdById: number;
}

@Injectable()
export class PrismaPublicationRepository extends PublicationRepository {
  // Inicializa a classe PrismaPublicationRepository e suas dependencias.
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  // Persiste save no armazenamento apropriado.
  async save(p: Publication): Promise<Publication> {
    const data = {
      title: p.title,
      content: p.content,
      type: p.type,
      status: p.status,
      linkUrl: p.linkUrl,
      displaySeconds: p.displaySeconds,
      originalDurationSeconds: p.originalDurationSeconds,
      mediaFileId: p.mediaFileId,
      createdById: p.createdById,
    };
    const row =
      p.id === null
        ? await this.prisma.publication.create({ data })
        : await this.prisma.publication.update({ where: { id: p.id }, data });
    return this.toDomain(row);
  }

  // Busca e retorna find By Id para uso pela aplicacao.
  async findById(id: number) {
    const row = await this.prisma.publication.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  // Busca e retorna find By Ids para uso pela aplicacao.
  async findByIds(ids: number[]) {
    if (ids.length === 0) return [];
    const rows = await this.prisma.publication.findMany({ where: { id: { in: ids } } });
    return rows.map((r) => this.toDomain(r));
  }

  // Busca e retorna find By Media File Id para uso pela aplicacao.
  async findByMediaFileId(mediaFileId: number) {
    const row = await this.prisma.publication.findUnique({ where: { mediaFileId } });
    return row ? this.toDomain(row) : null;
  }

  // Lista ou organiza list para uso pela aplicacao.
  async list(filter: { status?: PublicationStatus; type?: PublicationType }) {
    const rows = await this.prisma.publication.findMany({
      where: { status: filter.status, type: filter.type },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  // Lista ou organiza list Catalog para uso pela aplicacao.
  async listCatalog(
    filter: { status?: PublicationStatus; type?: PublicationType },
    pagination: Pagination,
  ): Promise<PaginatedItems<PublicationCatalogItem>> {
    const where: Prisma.PublicationWhereInput = { status: filter.status, type: filter.type };
    let cursorWhere: Prisma.PublicationWhereInput = where;
    if (pagination.afterId !== undefined) {
      const cursor = await this.prisma.publication.findUnique({
        where: { id: pagination.afterId },
        select: { id: true, createdAt: true },
      });
      if (cursor) {
        cursorWhere = {
          ...where,
          OR: [
            { createdAt: { lt: cursor.createdAt } },
            { createdAt: cursor.createdAt, id: { lt: cursor.id } },
          ],
        };
      }
    }

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.publication.findMany({
        where: cursorWhere,
        include: {
          createdBy: { select: { name: true } },
          programEntries: {
            select: {
              program: { select: { name: true } },
            },
          },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: pagination.afterId === undefined ? paginationOffset(pagination) : 0,
        take: pagination.pageSize,
      }),
      this.prisma.publication.count({ where: cursorWhere }),
    ]);
    return {
      items: rows.map(row => ({
        publication: this.toDomain(row),
        createdByName: row.createdBy.name,
        programNames: [...new Set(row.programEntries.map(entry => entry.program.name))]
          .sort((a, b) => a.localeCompare(b)),
        createdAt: row.createdAt.toISOString(),
      })),
      total,
    };
  }

  // Remove delete de acordo com as regras da aplicacao.
  async delete(id: number): Promise<void> {
    await this.prisma.publication.delete({ where: { id } });
  }

  // Cria ou converte to Domain para o formato esperado.
  private toDomain(row: PublicationRow): Publication {
    return Publication.restore({
      id: row.id,
      title: row.title,
      content: row.content,
      type: row.type,
      status: row.status,
      linkUrl: row.linkUrl,
      displaySeconds: row.displaySeconds,
      originalDurationSeconds: row.originalDurationSeconds,
      mediaFileId: row.mediaFileId,
      createdById: row.createdById,
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
