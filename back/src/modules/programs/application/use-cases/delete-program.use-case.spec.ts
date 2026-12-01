// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de delete program use case.
import { NotFoundError } from '../../../../shared/domain/errors';
import { Program } from '../../domain/program.entity';
import { ProgramDeletionPort } from '../program-deletion.port';
import { ProgramRepository } from '../../domain/program.repository';
import { DeleteProgramUseCase } from './delete-program.use-case';

describe('DeleteProgramUseCase', () => {
  let useCase: DeleteProgramUseCase;
  let findAggregateById: jest.Mock;
  let deleteWithScheduleEntries: jest.Mock;

  beforeEach(() => {
    findAggregateById = jest.fn().mockResolvedValue(Program.restore({
      id: 7,
      name: 'Programa teste',
      active: true,
      createdById: 1,
      playerTokenHash: null,
    }));
    deleteWithScheduleEntries = jest.fn().mockResolvedValue(undefined);
    useCase = new DeleteProgramUseCase(
      { findAggregateById } as unknown as ProgramRepository,
      { deleteWithScheduleEntries } as ProgramDeletionPort,
    );
  });

  it('deletes the program together with its scheduled entries', async () => {
    await useCase.execute(7);

    expect(deleteWithScheduleEntries).toHaveBeenCalledWith(7);
  });

  it('reports a missing program without mutating schedule entries', async () => {
    findAggregateById.mockResolvedValue(null);

    await expect(useCase.execute(99)).rejects.toThrow(NotFoundError);
    expect(deleteWithScheduleEntries).not.toHaveBeenCalled();
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
