// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de publication entity.
import { ValidationError } from '../../../shared/domain/errors';
import { MAX_MESSAGE_CONTENT_LENGTH, Publication } from './publication.entity';

describe('Publication', () => {
  const video = (custom?: number) =>
    Publication.createVideo({ title: 'V', originalDurationSeconds: 30, customDisplaySeconds: custom, mediaFileId: 1, createdById: 1 });

  it('novas publicações de qualquer tipo já nascem prontas para uso', () => {
    const p = Publication.createImage({ title: 'Banner', displaySeconds: 10, mediaFileId: 1, createdById: 1 });
    const v = video();
    const l = Publication.createLink({ title: 'L', url: 'https://site.com', displaySeconds: 10, createdById: 1 });
    const m = Publication.createMessage({ title: 'Aviso', content: 'Reunião às 14h', createdById: 1 });

    expect([p, v, l, m].every(publication => publication.isReady)).toBe(true);

    p.backToDraft();
    expect(p.isReady).toBe(false);
    p.publish();
    expect(p.isReady).toBe(true);
  });

  it('vídeo toca inteiro por padrão e é cortado pelo limite personalizado', () => {
    expect(video().defaultSeconds()).toBe(30);
    expect(video(12).defaultSeconds()).toBe(12);
    expect(video(90).defaultSeconds()).toBe(30); // limite maior que o vídeo: não repete
  });

  it('link exige https', () => {
    expect(() => Publication.createLink({ title: 'L', url: 'http://site.com', displaySeconds: 10, createdById: 1 })).toThrow(ValidationError);
    expect(() => Publication.createLink({ title: 'L', url: 'javascript:alert(1)', displaySeconds: 10, createdById: 1 })).toThrow(ValidationError);
    expect(Publication.createLink({ title: 'L', url: 'https://site.com', displaySeconds: 10, createdById: 1 }).linkUrl).toBe('https://site.com/');
  });

  it('mensagem exige texto, não tem mídia nem duração própria, e pode ser atualizada', () => {
    const message = Publication.createMessage({ title: 'Aviso', content: '  Reunião às 14h  ', createdById: 1 });
    expect(message.type).toBe('MESSAGE');
    expect(message.content).toBe('Reunião às 14h');
    expect(message.mediaFileId).toBeNull();
    expect(message.displaySeconds).toBeNull();
    expect(message.defaultSeconds()).toBeNull();
    expect(() => Publication.createMessage({ title: 'Aviso', content: '  ', createdById: 1 })).toThrow(ValidationError);

    message.update({ content: 'Horário atualizado' });
    expect(message.content).toBe('Horário atualizado');
  });

  it('limita a mensagem ao volume de leitura de aproximadamente um minuto', () => {
    const maxContent = 'a'.repeat(MAX_MESSAGE_CONTENT_LENGTH);
    const tooLongContent = `${maxContent}a`;
    const message = Publication.createMessage({ title: 'Aviso', content: maxContent, createdById: 1 });

    expect(message.content).toBe(maxContent);
    expect(() => Publication.createMessage({ title: 'Aviso', content: tooLongContent, createdById: 1 })).toThrow(ValidationError);
    expect(() => message.update({ content: tooLongContent })).toThrow(ValidationError);
  });

  it('imagem não pode ficar sem duração', () => {
    const img = Publication.createImage({ title: 'I', displaySeconds: 5, mediaFileId: 1, createdById: 1 });
    expect(() => img.update({ displaySeconds: null })).toThrow(ValidationError);
  });

  it('valida título e duração', () => {
    expect(() => Publication.createImage({ title: '  ', displaySeconds: 5, mediaFileId: 1, createdById: 1 })).toThrow(ValidationError);
    expect(() => Publication.createImage({ title: 'x', displaySeconds: 0, mediaFileId: 1, createdById: 1 })).toThrow(ValidationError);
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
