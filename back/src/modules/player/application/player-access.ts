// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a player access.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../shared/domain/errors';
import { PublicLinkTokenGenerator } from '../../../shared/domain/public-link-token-generator';
import { ProgramRepository } from '../../programs/domain/program.repository';
import { ProgramView } from '../../programs/application/program.view';

/** ☆ ★ ✮
 * Valida o token público do player. Devolve sempre "não encontrado" (404) para token
 * inexistente, revogado ou de programação inativa: não dá pistas a quem tenta adivinhar.
 ☆ ★ ✮ */
@Injectable()
export class PlayerAccess {
  // Inicializa a classe PlayerAccess e suas dependencias.
  constructor(
    private readonly programs: ProgramRepository,
    private readonly tokens: PublicLinkTokenGenerator,
  ) {}

  // Verifica a condicao de assert Valid e aplica as validacoes necessarias.
  async assertValid(token: string): Promise<ProgramView> {
    if (typeof token !== 'string' || token.length < 20 || token.length > 100) {
      throw new NotFoundError('Player não encontrado.');
    }
    const program = await this.programs.findByPlayerTokenHash(this.tokens.hash(token));
    if (!program) throw new NotFoundError('Player não encontrado.');
    return program;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
