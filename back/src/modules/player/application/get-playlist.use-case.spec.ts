// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de get playlist use case.
import { NotFoundError } from '../../../shared/domain/errors';
import { Clock } from '../../../shared/domain/clock';
import { ProgramView } from '../../programs/application/program.view';
import { ProgramRepository } from '../../programs/domain/program.repository';
import { ScheduleRepository } from '../../scheduling/domain/schedule.repository';
import { ScheduleDate } from '../../scheduling/domain/schedule-date.vo';
import { ScheduleEntry } from '../../scheduling/domain/schedule-entry.entity';
import { TimeWindow } from '../../scheduling/domain/time-window.vo';
import { PlayerAccess } from './player-access';
import { GetPlaylistUseCase } from './get-playlist.use-case';

const TOKEN = 'x'.repeat(43);
const makeProgram = (overrides: Partial<ProgramView> = {}): ProgramView => ({
  id: 8,
  name: 'Comunicados',
  active: true,
  createdById: 7,
  entries: [
    { id: 1, position: 0, publicationId: 11, publicationTitle: 'Post A', publicationContent: null, publicationType: 'IMAGE', publicationStatus: 'READY', displaySeconds: 10, originalDurationSeconds: null, mediaFileId: 51, linkUrl: null },
    { id: 2, position: 1, publicationId: 12, publicationTitle: 'Post B', publicationContent: null, publicationType: 'VIDEO', publicationStatus: 'READY', displaySeconds: 5, originalDurationSeconds: 12, mediaFileId: 52, linkUrl: null },
  ],
  ...overrides,
});

const scheduleEntry = (publicationId: number, start = 480, end = 1080, programId = 8) => ScheduleEntry.restore({
  id: publicationId,
  publicationId,
  programId,
  date: ScheduleDate.create('2026-10-28'),
  window: TimeWindow.create(start, end),
  turnSeconds: 20,
  createdById: 7,
});

class FixedClock extends Clock {
  // Inicializa a classe FixedClock e suas dependencias.
  constructor(private readonly instant = new Date('2026-10-28T15:00:00Z')) { super(); }
  // Implementa a operacao now da classe FixedClock.
  now() { return this.instant; }
}

const build = (
  program: ProgramView | null,
  validToken = true,
  schedules = [scheduleEntry(11), scheduleEntry(12)],
  instant = new Date('2026-10-28T15:00:00Z'),
) => {
  const access = {
    assertValid: async () => {
      if (!validToken || !program) throw new NotFoundError('x');
      return program;
    },
  } as unknown as PlayerAccess;
  const schedule = {
    findPlayerSnapshot: async (programId: number, date: string, minuteOfDay: number) => {
      const entries = schedules.filter(entry =>
        (entry.programId === programId) && entry.date.value === date && entry.isActiveAt(date, minuteOfDay)
      );
      const turns = new Map(entries.map(entry => [entry.publicationId, entry.turnSeconds]));
      let nextBoundary: number | null = null;
      for (const entry of schedules.filter(item => item.programId === programId && item.date.value === date)) {
        if (entry.window.startMinute > minuteOfDay && (nextBoundary === null || entry.window.startMinute < nextBoundary)) nextBoundary = entry.window.startMinute;
        if (entry.window.endMinute > minuteOfDay && (nextBoundary === null || entry.window.endMinute < nextBoundary)) nextBoundary = entry.window.endMinute;
      }
      return { activePublicationIds: [...new Set(entries.map(entry => entry.publicationId))], turnSecondsByPublicationId: turns, nextBoundaryMinute: nextBoundary };
    },
    list: async (filter: { programId?: number; from: string; to: string }) => schedules.filter(entry =>
      (filter.programId === undefined || entry.programId === filter.programId) &&
      entry.date.value >= filter.from &&
      entry.date.value <= filter.to,
    ),
  } as unknown as ScheduleRepository;
  return new GetPlaylistUseCase(access, schedule, new FixedClock(instant));
};

describe('GetPlaylistUseCase - reprodução por programação', () => {
  it('entrega somente conteúdos agendados e na ordem salva da programação', async () => {
    const playlist = await build(makeProgram()).execute({ token: TOKEN });
    expect(playlist.program).toEqual({ id: 8, name: 'Comunicados' });
    expect(playlist.items.map(item => [item.title, item.seconds, item.naturalSeconds])).toEqual([
      ['Post A', 20, null],
      ['Post B', 5, 12],
    ]);
  });

  it('não reproduz conteúdo fora da janela agendada', async () => {
    const playlist = await build(makeProgram(), true, [scheduleEntry(11, 480, 600)])
      .execute({ token: TOKEN });
    expect(playlist.items).toEqual([]);
  });

  it('ajusta a próxima consulta para uma transição de horário próxima', async () => {
    const playlist = await build(
      makeProgram(),
      true,
      [scheduleEntry(11, 480, 730), scheduleEntry(12, 480, 721)],
      new Date('2026-10-28T15:00:50Z'),
    ).execute({ token: TOKEN });

    expect(playlist.pollSeconds).toBe(10);
  });

  it('entrega mensagens agendadas junto aos itens da playlist, com seu texto', async () => {
    const program = makeProgram({
      entries: [
        ...makeProgram().entries,
        { id: 3, position: 2, publicationId: 13, publicationTitle: 'Aviso', publicationContent: 'Reunião às 14h', publicationType: 'MESSAGE', publicationStatus: 'READY', displaySeconds: null, originalDurationSeconds: null, mediaFileId: null, linkUrl: null },
      ],
    });
    const playlist = await build(program, true, [scheduleEntry(11), scheduleEntry(12), scheduleEntry(13)])
      .execute({ token: TOKEN });

    expect(playlist.items[2]).toMatchObject({
      title: 'Aviso',
      type: 'MESSAGE',
      content: 'Reunião às 14h',
      mediaFileId: null,
    });
  });

  it('só entrega itens agendados na programação requisitada', async () => {
    const otherProgramEntry = scheduleEntry(11, 480, 1080, 9);
    const playlist = await build(makeProgram(), true, [otherProgramEntry])
      .execute({ token: TOKEN });
    expect(playlist.items).toEqual([]);
  });

  it('retorna lista vazia quando o programa está pausado', async () => {
    const paused = await build(makeProgram({ active: false })).execute({ token: TOKEN });
    expect(paused.items).toEqual([]);
  });

  it('rejeita token inválido e programa inexistente', async () => {
    await expect(build(makeProgram(), false).execute({ token: TOKEN })).rejects.toThrow(NotFoundError);
    await expect(build(null).execute({ token: TOKEN })).rejects.toThrow(NotFoundError);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
