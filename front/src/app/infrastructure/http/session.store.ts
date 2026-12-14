// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de sessão com os serviços externos e a infraestrutura do frontend.
import { Injectable } from '@angular/core';
import { SessionStore } from '@domain/auth/auth.repository';

const KEY = 'tvot.token';
const LEGACY_KEY = 'tvcampus.token';

@Injectable()
export class LocalSessionStore extends SessionStore {
  // 𓆟 Obtém token. 𓆟
  getToken(): string | null {
    const token = localStorage.getItem(KEY);
    if (token) return token;

    const legacyToken = localStorage.getItem(LEGACY_KEY);
    if (legacyToken) {
      localStorage.setItem(KEY, legacyToken);
      localStorage.removeItem(LEGACY_KEY);
    }
    return legacyToken;
  }
  // 𓆟 Define token. 𓆟
  setToken(token: string): void {
    localStorage.setItem(KEY, token);
    localStorage.removeItem(LEGACY_KEY);
  }
  // 𓆟 Limpa valor correspondente. 𓆟
  clear(): void {
    localStorage.removeItem(KEY);
    localStorage.removeItem(LEGACY_KEY);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
