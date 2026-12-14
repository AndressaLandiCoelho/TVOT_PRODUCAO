// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de player playlist view.
import { ProgramPlaylistItem } from '../application/get-playlist.use-case';
import { toPlayerPlaylistItemView } from './player-playlist.view';

describe('toPlayerPlaylistItemView', () => {
  it('returns a player URL and omits the internal media file id', () => {
    const item: ProgramPlaylistItem = {
      entryId: 31,
      publicationId: 12,
      title: 'Promoção',
      content: null,
      type: 'VIDEO',
      mediaFileId: 44,
      linkUrl: null,
      seconds: 30,
      naturalSeconds: 120,
    };

    const view = toPlayerPlaylistItemView(item, 'player-token');

    expect(view).toEqual({
      id: 12,
      title: 'Promoção',
      content: null,
      type: 'VIDEO',
      display: { seconds: 30, naturalSeconds: 120 },
      mediaUrl: '/player/player-token/media/44',
      linkUrl: null,
    });
    expect(view).not.toHaveProperty('mediaFileId');
  });

  it('uses the 4K rendition for image content', () => {
    const item: ProgramPlaylistItem = {
      entryId: 31,
      publicationId: 12,
      title: 'Aviso',
      content: null,
      type: 'IMAGE',
      mediaFileId: 44,
      linkUrl: null,
      seconds: 15,
      naturalSeconds: null,
    };

    expect(toPlayerPlaylistItemView(item, 'player-token').mediaUrl)
      .toBe('/player/player-token/media/44?variant=tv4k');
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
