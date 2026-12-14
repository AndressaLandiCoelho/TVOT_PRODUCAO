// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os modelos de apresentacao de player playlist view.
import { ProgramPlaylistItem } from '../application/get-playlist.use-case';

interface PlayerPlaylistItemBase {
  id: number;
  title: string;
  display: {
    seconds: number;
    naturalSeconds: number | null;
  };
}

export type PlayerPlaylistItemView =
  | (PlayerPlaylistItemBase & { type: 'IMAGE'; content: null; mediaUrl: string; linkUrl: null })
  | (PlayerPlaylistItemBase & { type: 'VIDEO'; content: null; mediaUrl: string; linkUrl: null })
  | (PlayerPlaylistItemBase & { type: 'LINK'; content: null; mediaUrl: null; linkUrl: string })
  | (PlayerPlaylistItemBase & { type: 'MESSAGE'; content: string; mediaUrl: null; linkUrl: null });

// Implementa a operacao resolve Media Url.
function resolveMediaUrl(path: string): string {
  const base = process.env.PUBLIC_API_BASE_URL?.replace(/\/$/, '');
  return base ? `${base}${path}` : path;
}

// Cria ou converte to Player Playlist Item View para o formato esperado.
export function toPlayerPlaylistItemView(item: ProgramPlaylistItem, token: string): PlayerPlaylistItemView {
  const base = {
    id: item.publicationId,
    title: item.title,
    display: {
      seconds: item.seconds,
      naturalSeconds: item.naturalSeconds,
    },
  };
  const mediaUrl = item.mediaFileId === null
    ? null
    : resolveMediaUrl(`/player/${token}/media/${item.mediaFileId}${item.type === 'IMAGE' ? '?variant=tv4k' : ''}`);

  switch (item.type) {
    case 'IMAGE':
    case 'VIDEO':
      if (mediaUrl === null) throw new Error(`Mídia ${item.type.toLowerCase()} sem arquivo.`);
      return { ...base, type: item.type, content: null, mediaUrl, linkUrl: null };
    case 'LINK':
      if (item.linkUrl === null) throw new Error('Link sem URL.');
      return { ...base, type: 'LINK', content: null, mediaUrl: null, linkUrl: item.linkUrl };
    case 'MESSAGE':
      return { ...base, type: 'MESSAGE', content: item.content ?? '', mediaUrl: null, linkUrl: null };
    default:
      throw new Error(`Tipo de publicação desconhecido: ${item.type}`);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
