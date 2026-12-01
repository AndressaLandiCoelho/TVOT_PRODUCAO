// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define regras e operações de player da camada de domínio do frontend. 𓆟
import { PublicationType } from '../publication/publication.entity';

export interface PlayerItem {
  key: string;
  title: string;
  content: string | null;
  type: PublicationType;
  mediaUrl: string | null;
  linkUrl: string | null;
  seconds: number;
}

export interface PlayerPlaylist {
  program: { id: number; name: string; active: boolean };
  timezone: string;
  pollSeconds: number;
  items: PlayerItem[];
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
