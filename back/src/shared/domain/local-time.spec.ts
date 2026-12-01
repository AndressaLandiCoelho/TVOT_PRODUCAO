// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de local time.
import { toLocalMoment } from './local-time';

describe('toLocalMoment', () => {
  it('converte UTC para o fuso de São Paulo (UTC-3)', () => {
    expect(toLocalMoment(new Date('2026-10-26T15:30:00Z'))).toEqual({ date: '2026-10-26', minuteOfDay: 12 * 60 + 30 });
  });

  it('muda a data quando a meia-noite UTC ainda é "ontem" em São Paulo', () => {
    expect(toLocalMoment(new Date('2026-10-26T02:30:00Z'))).toEqual({ date: '2026-10-25', minuteOfDay: 23 * 60 + 30 });
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
