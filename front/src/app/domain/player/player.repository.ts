// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define o contrato ou modelo PlayerRepository da camada de domínio do frontend. 𓆟
import { Observable } from 'rxjs';
import { PlayerPlaylist } from './player.entity';

export abstract class PlayerRepository {
  // 𓆟 Define o contrato para obter a lista pública de reprodução a partir do token do player. 𓆟
  abstract playlist(token: string): Observable<PlayerPlaylist>;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
