// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a clock.
// ☆ ★ ✮ Porta para "que horas são?". Dependendo dela (e não de new Date()) os testes ☆ ★ ✮
// ☆ ★ ✮ conseguem fixar o tempo e as regras de data ficam determinísticas. ☆ ★ ✮
export abstract class Clock {
  // Implementa a operacao now da classe Clock.
  abstract now(): Date;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
