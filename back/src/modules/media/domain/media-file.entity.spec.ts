// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de media file entity.
import { MediaFile } from './media-file.entity';

describe('MediaFile', () => {
  it('confirma uma mídia pendente uma única vez de forma idempotente', () => {
    const media = MediaFile.pending(15);

    media.confirm();
    media.confirm();

    expect(media.status).toBe('READY');
  });

  it('processa duas confirmações simultâneas sem sair do estado READY', async () => {
    const media = MediaFile.pending(15);
    await Promise.all([
      Promise.resolve().then(() => media.confirm()),
      Promise.resolve().then(() => media.confirm()),
    ]);
    expect(media.status).toBe('READY');
  });

  it('segue o ciclo persistido de exclusão', () => {
    const media = MediaFile.restore(15, 'READY');

    media.requestDeletion();
    media.beginDeletion();
    media.markDeleted();

    expect(media.status).toBe('DELETED');
  });

  it('bloqueia começar exclusão antes da solicitação', () => {
    expect(() => MediaFile.restore(15, 'READY').beginDeletion()).toThrow();
  });

  it('permite exclusão de mídia pendente ou pronta', () => {
    expect(MediaFile.pending(15).canBeDeleted()).toBe(true);
    expect(MediaFile.restore(15, 'READY').canBeDeleted()).toBe(true);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
