// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a schedule entry history.
import { NotFoundError } from '../../../shared/domain/errors';
import { Prisma } from '@prisma/client';

// Persiste archive Schedule Entry no armazenamento apropriado.
export async function archiveScheduleEntry(tx: Prisma.TransactionClient, id: number): Promise<void> {
  const previous = await tx.scheduleEntry.findUnique({
    where: { id },
    include: { publication: { include: { createdBy: true } }, program: true },
  });
  if (!previous) throw new NotFoundError('Agendamento não encontrado.');
  await tx.scheduleEntryHistory.create({
    data: {
      scheduleEntryId: previous.id,
      publicationId: previous.publicationId,
      publicationTitle: previous.publication.title,
      publicationType: previous.publication.type,
      publicationStatus: previous.publication.status,
      authorId: previous.publication.createdById,
      authorName: previous.publication.createdBy.name,
      authorEmail: previous.publication.createdBy.email,
      programId: previous.programId,
      programName: previous.program?.name ?? null,
      date: previous.date,
      startMinute: previous.startMinute,
      endMinute: previous.endMinute,
      turnSeconds: previous.turnSeconds,
    },
  });
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
