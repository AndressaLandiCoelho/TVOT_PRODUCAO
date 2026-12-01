// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define o objeto de valor external link vo e suas validacoes.
import { ValidationError } from '../../../shared/domain/errors';

export const MAX_EXTERNAL_LINK_LENGTH = 2048;

/** ☆ ★ ✮
 * Value Object: link exibido em iframe no player.
 * Regras: só https (TVs/navegadores bloqueiam conteúdo misto), sem usuário/senha embutidos.
 * Obs.: sites que enviam X-Frame-Options/CSP frame-ancestors não podem ser embutidos — isso
 * não é detectável no backend; o front deve avisar o usuário.
 ☆ ★ ✮ */
export class ExternalLink {
  // Inicializa a classe ExternalLink e suas dependencias.
  private constructor(readonly value: string) {}

  // Cria ou converte create para o formato esperado.
  static create(raw: string): ExternalLink {
    const text = (raw ?? '').trim();
    if (text.length === 0 || text.length > MAX_EXTERNAL_LINK_LENGTH) throw new ValidationError('URL inválida.');
    let url: URL;
    try {
      url = new URL(text);
    } catch {
      throw new ValidationError('URL inválida.');
    }
    if (url.protocol !== 'https:') throw new ValidationError('Apenas links https:// são aceitos.');
    if (url.username || url.password) throw new ValidationError('O link não pode conter usuário ou senha.');
    return new ExternalLink(url.toString());
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
