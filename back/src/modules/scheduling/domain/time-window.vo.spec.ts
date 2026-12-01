// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de time window vo.
import { ValidationError } from '../../../shared/domain/errors';
import { parseHHmm, TimeWindow } from './time-window.vo';

describe('TimeWindow', () => {
  it('sem horários vira o dia inteiro', () => {
    const w = TimeWindow.fromTimes();
    expect([w.startMinute, w.endMinute]).toEqual([0, 1440]);
  });

  it('rejeita início depois do fim e janela só com um horário', () => {
    expect(() => TimeWindow.create(600, 600)).toThrow(ValidationError);
    expect(() => TimeWindow.fromTimes('10:00', '09:00')).toThrow(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        fields: { endTime: 'Deve ser posterior ao início.' },
      }),
    );
    expect(() => TimeWindow.fromTimes('10:00')).toThrow(ValidationError);
  });

  it('janelas que apenas se encostam não se sobrepõem', () => {
    const a = TimeWindow.create(480, 600);
    expect(a.overlaps(TimeWindow.create(600, 700))).toBe(false);
    expect(a.overlaps(TimeWindow.create(590, 650))).toBe(true);
  });

  it('o fim da janela é exclusivo', () => {
    const w = TimeWindow.create(480, 600);
    expect(w.contains(480)).toBe(true);
    expect(w.contains(599)).toBe(true);
    expect(w.contains(600)).toBe(false);
  });

  it('parseHHmm aceita 24:00 e rejeita lixo', () => {
    expect(parseHHmm('24:00')).toBe(1440);
    expect(() => parseHHmm('25:00')).toThrow(ValidationError);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
