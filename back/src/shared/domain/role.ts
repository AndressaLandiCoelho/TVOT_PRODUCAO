// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a role.
// ☆ ★ ✮ Papéis do sistema. Ficam em "shared" porque guardas de autorização de todos os módulos os usam. ☆ ★ ✮
// ☆ ★ ✮ const + type (em vez de enum do TS) para ser compatível, sem conversão, com o enum do Prisma. ☆ ★ ✮
export const Role = {
  ADMIN: 'ADMIN',
  EDITOR: 'EDITOR',
} as const;
export type Role = (typeof Role)[keyof typeof Role];
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
