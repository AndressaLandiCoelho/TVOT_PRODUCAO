// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Reúne formatadores de datas, durações e saudações usados na interface.
/** AAAA-MM-DD → "terça-feira, 27 de outubro" */
// 𓆟 Formata uma data ISO com o dia da semana e o mês por extenso. 𓆟
export function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
}

// 𓆟 Formata uma data ISO em uma apresentação curta. 𓆟
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');
}

// 𓆟 Formata uma data ISO conforme a localidade brasileira. 𓆟
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('pt-BR');
}

// 𓆟 Formata o título do mês e do ano para a interface. 𓆟
export function monthTitle(d: Date): string {
  const s = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// 𓆟 Formata uma duração em segundos para apresentação legível. 𓆟
export function duration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (s) return `${m}min ${s}s`;
  return `${m}min`;
}

// 𓆟 Calcula a data resultante ao adicionar uma quantidade de dias. 𓆟
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export const typeLabel: Record<string, string> = { IMAGE: 'Imagem', VIDEO: 'Vídeo', LINK: 'Link', MESSAGE: 'Mensagem' };

// 𓆟 Escolhe uma saudação de acordo com o horário atual. 𓆟
export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
