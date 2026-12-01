// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de purge expired publications use case.
import { Clock } from '../../../../shared/domain/clock';
import { PublicationPruningPort } from '../publication-pruning.port';
import { PurgeExpiredPublicationsUseCase } from './purge-expired-publications.use-case';

class FixedClock extends Clock {
  // Inicializa a classe FixedClock e suas dependencias.
  constructor(private readonly instant: Date) { super(); }
  // Implementa a operacao now da classe FixedClock.
  now() { return this.instant; }
}

class FakePublicationPruningPort extends PublicationPruningPort {
  cutoff: Date | null = null;
  scheduledFrom: Date | null = null;

  // Remove delete Expired Before de acordo com as regras da aplicacao.
  async deleteExpiredBefore(cutoff: Date, scheduledFrom: Date): Promise<number> {
    this.cutoff = cutoff;
    this.scheduledFrom = scheduledFrom;
    return 3;
  }
}

describe('PurgeExpiredPublicationsUseCase', () => {
  it('uses a six-calendar-month cutoff and the application local date', async () => {
    const pruning = new FakePublicationPruningPort();
    const useCase = new PurgeExpiredPublicationsUseCase(
      pruning,
      new FixedClock(new Date('2026-08-31T12:15:00.000Z')),
    );

    await expect(useCase.execute()).resolves.toBe(3);

    expect(pruning.cutoff).toEqual(new Date('2026-02-28T12:15:00.000Z'));
    expect(pruning.scheduledFrom).toEqual(new Date('2026-08-31T00:00:00.000Z'));
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
