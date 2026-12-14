// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define as regras para identificar e criar o administrador inicial.

import { User } from '../domain/user.entity';

export class InitialAdminPolicy {
  private readonly email: string;

  constructor(configuredEmail: string) {
    this.email = configuredEmail.trim().toLowerCase() || 'admin@tvot.local';
  }

  isInitialAdmin(user: User): boolean {
    return user.email.value === this.email;
  }
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
