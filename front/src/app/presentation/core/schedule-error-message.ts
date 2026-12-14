// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Reúne operações de apresentação de schedule-error-message usadas pelas páginas e componentes do frontend.
// 𓆟 Monta a mensagem que informa que o agendamento foi concluído. 𓆟
export function completedScheduleMessage(count: number): string {
  if (count <= 0) return '';
  const label = count === 1 ? 'agendamento concluído' : 'agendamentos concluídos';
  return ` ${count} ${label}.`;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
