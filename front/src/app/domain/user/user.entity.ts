// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define regras e operações de usuário da camada de domínio do frontend.
export type Role = 'ADMIN' | 'EDITOR';

export interface User {
  id: number;
  name: string;
  email: string;
  roles: Role[];
  active: boolean;
}

export const hasRole = (user: User | null, role: Role): boolean => !!user?.roles?.includes(role);
export const isAdmin = (user: User | null): boolean => hasRole(user, 'ADMIN');
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
