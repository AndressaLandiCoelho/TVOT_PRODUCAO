// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de schedule timeline.
import { ScheduleDate } from './schedule-date.vo';
import { ScheduleEntry } from './schedule-entry.entity';
import { activeEntriesAt, nextBoundaryMinute } from './schedule-timeline';
import { TimeWindow } from './time-window.vo';

const entry = (id: number, publicationId: number, start: number, end: number) =>
  ScheduleEntry.restore({
    id,
    publicationId,
    programId: 1,
    date: ScheduleDate.create('2026-10-26'),
    window: TimeWindow.create(start, end),
    turnSeconds: 10,
    createdById: 1,
  });

describe('schedule timeline', () => {
  const allDay = entry(1, 10, 0, 1440);
  const morning = entry(2, 20, 480, 600); // 08:00-10:00

  it('só devolve entradas ativas, na ordem do id', () => {
    expect(activeEntriesAt([morning, allDay], '2026-10-26', 500).map((e) => e.id)).toEqual([1, 2]);
    expect(activeEntriesAt([morning, allDay], '2026-10-26', 700).map((e) => e.id)).toEqual([1]);
    expect(activeEntriesAt([morning, allDay], '2026-10-27', 500)).toEqual([]);
  });

  it('calcula o próximo instante em que a lista muda', () => {
    expect(nextBoundaryMinute([allDay, morning], '2026-10-26', 400)).toBe(480); // começa às 08:00
    expect(nextBoundaryMinute([allDay, morning], '2026-10-26', 500)).toBe(600); // termina às 10:00
    expect(nextBoundaryMinute([allDay, morning], '2026-10-26', 700)).toBe(1440); // fim do dia
    expect(nextBoundaryMinute([], '2026-10-26', 700)).toBeNull();
  });

  it('calcula a próxima transição em listas grandes sem expandir argumentos', () => {
    const afternoon = entry(3, 30, 800, 1000);
    expect(nextBoundaryMinute(Array(100_000).fill(afternoon), '2026-10-26', 700)).toBe(800);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
