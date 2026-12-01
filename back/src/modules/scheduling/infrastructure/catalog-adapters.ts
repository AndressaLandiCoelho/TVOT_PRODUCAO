// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a catalog adapters.
import { Injectable } from '@nestjs/common';
import { PublicationRepository } from '../../publications/domain/publication.repository';
import { PublicationCatalog, PublicationSummary } from '../domain/catalogs';

/** ☆ ★ ✮
 * Adaptadores (anti-corruption layer): traduzem os modelos de outros módulos para o
 * "vocabulário mínimo" que a programação precisa. Se Publication mudar, só este arquivo muda.
 ☆ ★ ✮ */
@Injectable()
export class PublicationCatalogAdapter extends PublicationCatalog {
  // Inicializa a classe PublicationCatalogAdapter e suas dependencias.
  constructor(private readonly publications: PublicationRepository) {
    super();
  }
  // Busca e retorna find Summary para uso pela aplicacao.
  async findSummary(id: number): Promise<PublicationSummary | null> {
    const p = await this.publications.findById(id);
    return p ? { id: p.id as number, ready: p.isReady, defaultSeconds: p.defaultSeconds() } : null;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
