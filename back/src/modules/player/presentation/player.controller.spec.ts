// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa as respostas HTTP e o controle de acesso dos endpoints do player.
import { Test, TestingModule } from '@nestjs/testing';
import { Request, Response } from 'express';
import { MediaResponder } from '../../media/presentation/media-responder';
import { PlayerMediaAccessPolicy } from '../application/player-media-access-policy';
import { GetPlaylistUseCase, ProgramPlaylist } from '../application/get-playlist.use-case';
import { PlayerController } from './player.controller';

describe('PlayerController', () => {
  let moduleRef: TestingModule;
  let controller: PlayerController;
  const playlist: ProgramPlaylist = {
    program: { id: 1, name: 'Recepção' },
    pollSeconds: 30,
    items: [{
      entryId: 7,
      publicationId: 12,
      title: 'Aviso',
      content: null,
      type: 'IMAGE',
      mediaFileId: 44,
      linkUrl: null,
      seconds: 15,
      naturalSeconds: null,
    }],
  };
  const getPlaylist = { execute: jest.fn() };

  beforeEach(async () => {
    getPlaylist.execute.mockResolvedValue(playlist);
    moduleRef = await Test.createTestingModule({
      controllers: [PlayerController],
      providers: [
        { provide: GetPlaylistUseCase, useValue: getPlaylist },
        { provide: PlayerMediaAccessPolicy, useValue: {} },
        { provide: MediaResponder, useValue: {} },
      ],
    }).compile();
    controller = moduleRef.get(PlayerController);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('keeps the playlist ETag stable and updates the polling interval on 304', async () => {
    const first = createResponse();
    await controller.playlist('player-token', { headers: {} } as Request, first.response);
    const body = first.json.mock.calls[0][0] as { version: string };
    const etag = `"${body.version}"`;

    getPlaylist.execute.mockResolvedValue({ ...playlist, pollSeconds: 8 });
    const second = createResponse();
    await controller.playlist(
      'player-token',
      { headers: { 'if-none-match': etag } } as Request,
      second.response,
    );

    expect(second.set).toHaveBeenCalledWith(expect.objectContaining({
      ETag: etag,
      'X-Player-Poll-Seconds': '8',
    }));
    expect(second.status).toHaveBeenCalledWith(304);
    expect(second.end).toHaveBeenCalled();
    expect(second.json).not.toHaveBeenCalled();
  });
});

function createResponse() {
  const response = {
    set: jest.fn(),
    status: jest.fn(),
    json: jest.fn(),
    end: jest.fn(),
  };
  response.status.mockReturnValue(response);
  return { response: response as unknown as Response, ...response };
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
