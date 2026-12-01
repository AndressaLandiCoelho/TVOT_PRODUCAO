// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define regras e operações de usuário da camada de domínio do frontend. 𓆟
export type Role = 'ADMIN' | 'EDITOR';

export interface User {
  id: number;
  name: string;
  email: string;
  roles: Role[];
  active: boolean;
}

export interface NewUser {
  name: string;
  email: string;
  password: string;
  roles: Role[];
}

export const hasRole = (user: User | null, role: Role): boolean => !!user?.roles?.includes(role);
export const isAdmin = (user: User | null): boolean => hasRole(user, 'ADMIN');
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
