// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os casos de uso de agendamento, coordenando as operações da aplicação a partir dos contratos de domínio.
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import {
  NewScheduleEntry, ScheduleChanges, ScheduleEntry, ScheduleFilter,
} from '@domain/schedule/schedule.entity';
import { ScheduleRepository } from '@domain/schedule/schedule.repository';
import { validateScheduleEntry } from '@domain/schedule/schedule.rules';

@Injectable({ providedIn: 'root' })
export class ListScheduleUseCase {
  private repo = inject(ScheduleRepository);
  // 𓆟 Executa o caso de uso que lista as entradas de agendamento. 𓆟
  execute(filter?: ScheduleFilter) { return this.repo.list(filter); }
}

@Injectable({ providedIn: 'root' })
export class ListExpiredProgramPublicationsUseCase {
  private repo = inject(ScheduleRepository);
  // 𓆟 Executa o caso de uso que lista as publicações expiradas de um programa. 𓆟
  execute(programId: number) { return this.repo.expiredPublicationIds(programId); }
}

@Injectable({ providedIn: 'root' })
export class CreateScheduleEntryUseCase {
  private repo = inject(ScheduleRepository);
  // 𓆟 Executa o caso de uso que cria uma entrada de agendamento. 𓆟
  execute(input: NewScheduleEntry): Observable<ScheduleEntry> {
    const error = validateScheduleEntry(input);
    if (error) return throwError(() => new Error(error));
    return this.repo.create(input);
  }
}

@Injectable({ providedIn: 'root' })
export class UpdateScheduleEntryUseCase {
  private repo = inject(ScheduleRepository);
  // 𓆟 Executa o caso de uso que atualiza uma entrada de agendamento. 𓆟
  execute(id: number, changes: ScheduleChanges) { return this.repo.update(id, changes); }
}

@Injectable({ providedIn: 'root' })
export class DeleteScheduleEntryUseCase {
  private repo = inject(ScheduleRepository);
  // 𓆟 Executa o caso de uso que exclui uma entrada de agendamento. 𓆟
  execute(id: number) { return this.repo.delete(id); }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
