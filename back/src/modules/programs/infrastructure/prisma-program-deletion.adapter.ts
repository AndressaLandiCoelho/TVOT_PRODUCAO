// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Adapta a integracao externa de prisma program deletion adapter ao dominio da aplicacao.
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../../shared/domain/errors';
import { PrismaService } from '../../../shared/infrastructure/prisma.service';
import { archiveScheduleEntry } from '../../scheduling/infrastructure/schedule-entry-history';
import { ProgramDeletionPort } from '../application/program-deletion.port';

@Injectable()
export class PrismaProgramDeletionAdapter extends ProgramDeletionPort {
  // Inicializa a classe PrismaProgramDeletionAdapter e suas dependencias.
  constructor(private readonly prisma: PrismaService) { super(); }

  // Exclui a programacao e arquiva os agendamentos associados.
  async deleteWithScheduleEntries(programId: number): Promise<void> {
    try {
      await this.prisma.$transaction(async tx => {
        const programs = await tx.$queryRaw<{ id: number }[]>`
          SELECT id FROM programs WHERE id = ${programId} FOR UPDATE
        `;
        if (programs.length !== 1) throw new NotFoundError('Programação não encontrada.');

        const scheduleEntries = await tx.$queryRaw<{ id: number }[]>`
          SELECT id FROM schedule_entries WHERE programId = ${programId} FOR UPDATE
        `;
        for (const entry of scheduleEntries) {
          await archiveScheduleEntry(tx, entry.id);
        }

        if (scheduleEntries.length > 0) {
          const deletedEntries = await tx.scheduleEntry.deleteMany({ where: { programId } });
          if (deletedEntries.count !== scheduleEntries.length) {
            throw new ConflictError('Os agendamentos mudaram; atualize a programação e tente novamente.');
          }
        }

        await tx.program.delete({ where: { id: programId } });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2003') {
          throw new ConflictError('Não foi possível excluir a programação porque existem registros vinculados.');
        }
        if (error.code === 'P2025') throw new NotFoundError('Programação não encontrada.');
      }
      throw error;
    }
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
