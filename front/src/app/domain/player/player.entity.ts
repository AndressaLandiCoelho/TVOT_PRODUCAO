// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define regras e operações de player da camada de domínio do frontend.
import { PublicationType } from '../publication/publication.entity';

export interface PlayerItem {
  key: string;
  title: string;
  content: string | null;
  type: PublicationType;
  mediaUrl: string | null;
  linkUrl: string | null;
  seconds: number;
  naturalSeconds: number | null;
}

export interface PlayerPlaylist {
  program: { id: number; name: string; active: boolean };
  timezone: string;
  pollSeconds: number;
  items: PlayerItem[];
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
