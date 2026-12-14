// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os casos de uso de publicação, coordenando as operações da aplicação a partir dos contratos de domínio.
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import {
  NewPublication, Publication, PublicationChanges, PublicationFilter, validateNewPublication,
} from '@domain/publication/publication.entity';
import { PublicationRepository } from '@domain/publication/publication.repository';

@Injectable({ providedIn: 'root' })
export class ListPublicationsUseCase {
  private repo = inject(PublicationRepository);
  // 𓆟 Executa o caso de uso que lista publicações conforme os filtros informados. 𓆟
  execute(filter?: PublicationFilter) { return this.repo.list(filter); }
}

@Injectable({ providedIn: 'root' })
export class CreatePublicationUseCase {
  private repo = inject(PublicationRepository);
  // 𓆟 Executa o caso de uso que cria uma publicação. 𓆟
  execute(input: NewPublication): Observable<Publication> {
    const error = validateNewPublication(input);
    if (error) return throwError(() => new Error(error));
    return this.repo.create(input);
  }
}

@Injectable({ providedIn: 'root' })
export class UpdatePublicationUseCase {
  private repo = inject(PublicationRepository);
  // 𓆟 Executa o caso de uso que atualiza uma publicação. 𓆟
  execute(id: number, changes: PublicationChanges) { return this.repo.update(id, changes); }
}

@Injectable({ providedIn: 'root' })
export class PublishPublicationUseCase {
  private repo = inject(PublicationRepository);
  // 𓆟 Executa o caso de uso que publica uma publicação. 𓆟
  execute(id: number) { return this.repo.publish(id); }
}

@Injectable({ providedIn: 'root' })
export class UnpublishPublicationUseCase {
  private repo = inject(PublicationRepository);
  // 𓆟 Executa o caso de uso que retira uma publicação do ar. 𓆟
  execute(id: number) { return this.repo.unpublish(id); }
}

@Injectable({ providedIn: 'root' })
export class DeletePublicationUseCase {
  private repo = inject(PublicationRepository);
  // 𓆟 Executa o caso de uso que exclui uma publicação. 𓆟
  execute(id: number) { return this.repo.delete(id); }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
