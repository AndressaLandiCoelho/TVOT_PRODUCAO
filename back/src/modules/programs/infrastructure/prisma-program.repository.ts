// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o acesso a dados e o contrato de repositorio de prisma program repository.
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError, ValidationError } from '../../../shared/domain/errors';
import { paginationOffset } from '../../../shared/application/pagination';
import { PaginatedItems, Pagination } from '../../../shared/domain/pagination';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { Program } from '../domain/program.entity';
import { ProgramView } from '../application/program.view';
import { ProgramRepository } from '../domain/program.repository';

const programInclude = {
  entries: {
    include: { publication: true },
    orderBy: { position: 'asc' as const },
  },
};
type ProgramRow = Prisma.ProgramGetPayload<{ include: typeof programInclude }>;

@Injectable()
export class PrismaProgramRepository extends ProgramRepository {
  // Inicializa a classe PrismaProgramRepository e suas dependencias.
  constructor(private readonly prisma: PrismaService) { super(); }

  // Cria ou converte create para o formato esperado.
  async create(program: Program): Promise<ProgramView> {
    try {
      const row = await this.prisma.program.create({
        data: { name: program.name, active: program.active, createdById: program.createdById, playerTokenHash: program.playerTokenHash },
        include: programInclude,
      });
      return this.toView(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictError('Já existe uma programação com esse nome.');
      }
      throw error;
    }
  }

  // Busca e retorna find By Id para uso pela aplicacao.
  async findById(id: number): Promise<ProgramView | null> {
    const row = await this.prisma.program.findUnique({ where: { id }, include: programInclude });
    return row ? this.toView(row) : null;
  }

  // Busca e retorna find Aggregate By Id para uso pela aplicacao.
  async findAggregateById(id: number): Promise<Program | null> {
    const row = await this.prisma.program.findUnique({ where: { id } });
    return row ? Program.restore({ id: row.id, name: row.name, active: row.active, createdById: row.createdById, playerTokenHash: row.playerTokenHash }) : null;
  }

  // Busca e retorna find By Player Token Hash para uso pela aplicacao.
  async findByPlayerTokenHash(hash: string): Promise<ProgramView | null> {
    const row = await this.prisma.program.findUnique({ where: { playerTokenHash: hash }, include: programInclude });
    return row ? this.toView(row) : null;
  }

  // Lista ou organiza list para uso pela aplicacao.
  async list(pagination: Pagination): Promise<PaginatedItems<ProgramView>> {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.program.findMany({
        include: programInclude,
        orderBy: [{ active: 'desc' }, { name: 'asc' }, { id: 'asc' }],
        skip: paginationOffset(pagination),
        take: pagination.pageSize,
      }),
      this.prisma.program.count(),
    ]);
    return { items: rows.map((row) => this.toView(row)), total };
  }

  // Persiste save no armazenamento apropriado.
  async save(program: Program): Promise<ProgramView> {
    if (program.id === null) throw new ValidationError('A programação ainda não foi criada.');
    try {
      const row = await this.prisma.program.update({
        where: { id: program.id },
        data: { name: program.name, active: program.active, playerTokenHash: program.playerTokenHash },
        include: programInclude,
      });
      return this.toView(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictError('Já existe uma programação com esse nome.');
      }
      throw error;
    }
  }

  // Implementa a operacao add Publications da classe PrismaProgramRepository.
  async addPublications(programId: number, publicationIds: number[]): Promise<ProgramView> {
    try {
      await this.prisma.$transaction(async tx => {
        await this.lockProgram(tx, programId);
        const program = await tx.program.findUnique({ where: { id: programId }, include: { entries: true } });
        if (!program) throw new NotFoundError('Programação não encontrada.');
        const nextPosition = program.entries.reduce((max, entry) => Math.max(max, entry.position), -1) + 1;
        await tx.programPublication.createMany({
          data: publicationIds.map((publicationId, index) => ({ programId, publicationId, position: nextPosition + index })),
        });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictError('Não foi possível adicionar os conteúdos à programação.');
      }
      throw error;
    }
    const updated = await this.findById(programId);
    if (!updated) throw new NotFoundError('Programação não encontrada.');
    return updated;
  }

  // Implementa a operacao ensure Publication da classe PrismaProgramRepository.
  async ensurePublication(programId: number, publicationId: number): Promise<void> {
    await this.prisma.$transaction(async tx => {
      await this.lockProgram(tx, programId);
      const program = await tx.program.findUnique({ where: { id: programId }, include: { entries: true } });
      if (!program) throw new NotFoundError('Programação não encontrada.');
      if (program.entries.some(entry => entry.publicationId === publicationId)) return;

      const publication = await tx.publication.findUnique({ where: { id: publicationId }, select: { id: true } });
      if (!publication) throw new NotFoundError('Conteúdo não encontrado.');

      const position = program.entries.reduce((max, entry) => Math.max(max, entry.position), -1) + 1;
      await tx.programPublication.create({ data: { programId, publicationId, position } });
    });
  }

  // Remove remove Entry de acordo com as regras da aplicacao.
  async removeEntry(programId: number, entryId: number): Promise<ProgramView> {
    const link = await this.prisma.programPublication.findFirst({ where: { id: entryId, programId } });
    if (!link) throw new NotFoundError('Este conteúdo não pertence à programação.');
    await this.prisma.programPublication.delete({ where: { id: link.id } });
    const updated = await this.findById(programId);
    if (!updated) throw new NotFoundError('Programação não encontrada.');
    return updated;
  }

  // Implementa a operacao lock Program da classe PrismaProgramRepository.
  private async lockProgram(tx: Prisma.TransactionClient, programId: number): Promise<void> {
    const programs = await tx.$queryRaw<{ id: number }[]>`
      SELECT id FROM programs WHERE id = ${programId} FOR UPDATE
    `;
    if (programs.length !== 1) throw new NotFoundError('Programação não encontrada.');
  }

  // Cria ou converte to View para o formato esperado.
  private toView(row: ProgramRow): ProgramView {
    return {
      id: row.id,
      name: row.name,
      active: row.active,
      createdById: row.createdById,
      entries: row.entries.map(link => ({
        id: link.id,
        position: link.position,
        publicationId: link.publicationId,
        publicationTitle: link.publication.title,
        publicationContent: link.publication.content,
        publicationType: link.publication.type,
        publicationStatus: link.publication.status,
        displaySeconds: link.publication.displaySeconds,
        originalDurationSeconds: link.publication.originalDurationSeconds,
        mediaFileId: link.publication.mediaFileId,
        linkUrl: link.publication.linkUrl,
      })),
    };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
