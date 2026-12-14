// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de player.http com os serviços externos e a infraestrutura do frontend.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { PublicationType } from '@domain/publication/publication.entity';
import { PlayerItem, PlayerPlaylist } from '@domain/player/player.entity';
import { PlayerRepository } from '@domain/player/player.repository';
import { api } from '../http/api';

interface PlayerPlaylistItemDto {
  id: number;
  title: string;
  content: string | null;
  type: PublicationType;
  display: {
    seconds: number;
    naturalSeconds: number | null;
  };
  mediaUrl: string | null;
  linkUrl: string | null;
}

interface PlayerPlaylistDto {
  program: { id: number; name: string; active: boolean };
  timezone: string;
  pollSeconds: number;
  items: PlayerPlaylistItemDto[];
}

@Injectable()
export class HttpPlayerRepository extends PlayerRepository {
  private http = inject(HttpClient);

  // 𓆟 Busca na API a lista pública de reprodução associada ao token do player. 𓆟
  playlist(token: string): Observable<PlayerPlaylist> {
    return this.http.get<PlayerPlaylistDto>(api(`/player/${token}`), { observe: 'response' }).pipe(
      map(response => {
        const res = response.body;
        if (!res) throw new Error('A resposta do player não incluiu a playlist.');
        const headerPollSeconds = Number(response.headers.get('X-Player-Poll-Seconds'));
        const pollSeconds = Number.isInteger(headerPollSeconds) && headerPollSeconds > 0
          ? headerPollSeconds
          : res.pollSeconds;

        return {
          program: res.program,
          timezone: res.timezone,
          pollSeconds,
          items: res.items.map(item => {
            let mediaUrl: string | null = null;
            if ((item.type === 'IMAGE' || item.type === 'VIDEO') && item.mediaUrl) {
              mediaUrl = new URL(item.mediaUrl, api('/')).toString();
            }

            let linkUrl: string | null = null;
            if (item.type === 'LINK') linkUrl = item.linkUrl;

            return {
              key: String(item.id),
              title: item.title,
              content: item.content ?? null,
              type: item.type,
              mediaUrl,
              linkUrl,
              seconds: item.display.seconds,
              naturalSeconds: item.display.naturalSeconds,
            };
          }),
        };
      }),
    );
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
