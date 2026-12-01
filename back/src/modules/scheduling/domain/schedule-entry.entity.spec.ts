// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de schedule entry entity.
import { ConflictError, ValidationError } from '../../../shared/domain/errors';
import { ScheduleDate } from './schedule-date.vo';
import { assertNoDuplicatePublication, ScheduleEntry } from './schedule-entry.entity';
import { TimeWindow } from './time-window.vo';

const make = (publicationId: number, start = 0, end = 1440, id: number | null = null) =>
  ScheduleEntry.restore({
    id,
    publicationId,
    programId: 1,
    date: ScheduleDate.create('2026-10-26'),
    window: TimeWindow.create(start, end),
    turnSeconds: 10,
    createdById: 1,
  });

describe('ScheduleEntry', () => {
  it('conteúdos diferentes podem estar agendados na mesma programação e horário', () => {
    expect(() => assertNoDuplicatePublication(make(2), [make(1, 0, 1440, 5)])).not.toThrow();
  });

  it('a MESMA publicação em janelas sobrepostas é conflito', () => {
    expect(() => assertNoDuplicatePublication(make(1, 480, 600), [make(1, 540, 700, 5)])).toThrow(ConflictError);
  });

  it('a MESMA publicação em janelas que só se encostam é permitida', () => {
    expect(() => assertNoDuplicatePublication(make(1, 480, 600), [make(1, 600, 700, 5)])).not.toThrow();
  });

  it('ao editar, a entrada não conflita consigo mesma', () => {
    const self = make(1, 480, 600, 5);
    expect(() => assertNoDuplicatePublication(self, [self])).not.toThrow();
  });

  it('valida turnSeconds', () => {
    expect(() => make(1).reschedule({ turnSeconds: 0 })).toThrow(ValidationError);
    expect(() => make(1).reschedule({ turnSeconds: 3601 })).toThrow(ValidationError);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
