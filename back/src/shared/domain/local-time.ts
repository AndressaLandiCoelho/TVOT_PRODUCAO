// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a local time.
// ☆ ★ ✮ Regra de negócio: a programação é entendida no fuso de São Paulo (sem horário de verão desde 2019). ☆ ★ ✮
// ☆ ★ ✮ Os instantes continuam em UTC; só convertemos para "data + minuto do dia" na hora de comparar. ☆ ★ ✮
export const APP_TIMEZONE = 'America/Sao_Paulo';

export interface LocalMoment {
  /** ☆ ★ ✮ YYYY-MM-DD no fuso do negócio ☆ ★ ✮ */
  date: string;
  /** ☆ ★ ✮ minutos desde 00:00 (0..1439) ☆ ★ ✮ */
  minuteOfDay: number;
}

// Cria ou converte to Local Moment para o formato esperado.
export function toLocalMoment(instant: Date, timeZone: string = APP_TIMEZONE): LocalMoment {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = Object.fromEntries(
    fmt
      .formatToParts(instant)
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minuteOfDay: Number(parts.hour) * 60 + Number(parts.minute),
  };
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
