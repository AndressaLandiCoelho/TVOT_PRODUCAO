// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso add program entries use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { ConflictError, NotFoundError, ValidationError } from '../../../../shared/domain/errors';
import { PublicationStatus } from '../../../publications/domain/publication-type';
import { PublicationRepository } from '../../../publications/domain/publication.repository';
import { ProgramRepository } from '../../domain/program.repository';

@Injectable()
export class AddProgramEntriesUseCase {
  // Inicializa a classe AddProgramEntriesUseCase e suas dependencias.
  constructor(
    private readonly programs: ProgramRepository,
    private readonly publications: PublicationRepository,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(programId: number, publicationIds: number[]) {
    if (publicationIds.length === 0) throw new ValidationError('Selecione ao menos um conteúdo.');
    if (new Set(publicationIds).size !== publicationIds.length) {
      throw new ValidationError('A lista contém conteúdos repetidos.');
    }
    if (!(await this.programs.findAggregateById(programId))) {
      throw new NotFoundError('Programação não encontrada.');
    }

    const publications = await this.publications.findByIds(publicationIds);
    if (publications.length !== publicationIds.length) {
      throw new NotFoundError('Um ou mais conteúdos não foram encontrados.');
    }
    if (publications.some(publication => publication.status !== PublicationStatus.READY)) {
      throw new ConflictError('Publique os conteúdos antes de adicioná-los à programação.');
    }

    return this.programs.addPublications(programId, publicationIds);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
