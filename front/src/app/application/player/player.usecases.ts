// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa os casos de uso de player, coordenando as operações da aplicação a partir dos contratos de domínio. 𓆟
import { Injectable, inject } from '@angular/core';
import { PlayerRepository } from '@domain/player/player.repository';

@Injectable({ providedIn: 'root' })
export class LoadPlayerPlaylistUseCase {
  private repo = inject(PlayerRepository);
  // 𓆟 Executa o caso de uso que carrega a lista pública de reprodução do player. 𓆟
  execute(token: string) { return this.repo.playlist(token); }
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
