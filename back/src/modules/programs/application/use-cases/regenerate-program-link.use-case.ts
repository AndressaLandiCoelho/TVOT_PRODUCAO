// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso regenerate program link use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors';
import { PublicLinkTokenGenerator } from '../../../../shared/domain/public-link-token-generator';
import { ProgramRepository } from '../../domain/program.repository';

@Injectable()
export class RegenerateProgramLinkUseCase {
  // Inicializa a classe RegenerateProgramLinkUseCase e suas dependencias.
  constructor(
    private readonly programs: ProgramRepository,
    private readonly tokens: PublicLinkTokenGenerator,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(programId: number): Promise<{ token: string; playerUrl: string }> {
    const program = await this.programs.findAggregateById(programId);
    if (!program) throw new NotFoundError('Programação não encontrada.');

    const token = this.tokens.generate();
    program.setPlayerTokenHash(this.tokens.hash(token));
    await this.programs.save(program);
    return { token, playerUrl: `/player/${token}` };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
