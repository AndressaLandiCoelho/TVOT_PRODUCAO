// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de program-player-token com os serviços externos e a infraestrutura do frontend.
import { Injectable } from '@angular/core';
import { ProgramPlayerTokenStore } from '@domain/auth/auth.repository';

@Injectable()
export class LocalProgramPlayerTokenStore extends ProgramPlayerTokenStore {
  // 𓆟 Obtém valor correspondente. 𓆟
  get(userId: number, programId: number): string | null {
    return localStorage.getItem(this.key(userId, programId));
  }

  // 𓆟 Define valor correspondente. 𓆟
  set(userId: number, programId: number, token: string): void {
    localStorage.setItem(this.key(userId, programId), token);
  }

  // 𓆟 Monta a chave que identifica a preferência do programa para o usuário. 𓆟
  private key(userId: number, programId: number): string {
    return `office-total.program-player-token.${userId}.${programId}`;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
