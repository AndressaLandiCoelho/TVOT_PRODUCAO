// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Mapeia as programacoes para cores usadas na interface.

const PROGRAM_COLORS = ['#159a72', '#dc8a28', '#4b78dc', '#a653be', '#d55252'];

export function programColor(programId: number | null): string {
  if (programId === null) return '#8592a8';
  return PROGRAM_COLORS[Math.abs(programId) % PROGRAM_COLORS.length];
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
