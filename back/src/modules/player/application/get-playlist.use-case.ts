// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa o caso de uso get playlist use case da aplicacao.
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/domain/clock';
import { toLocalMoment } from '../../../shared/domain/local-time';
import { ProgramView } from '../../programs/application/program.view';
import { resolveScheduledDisplay } from '../../scheduling/domain/scheduled-display';

import { ScheduleRepository } from '../../scheduling/domain/schedule.repository';
import { PlayerAccess } from './player-access';

const MAX_POLL_SECONDS = 30;

export interface ProgramPlaylistItem {
  entryId: number;
  publicationId: number;
  title: string;
  content: string | null;
  type: string;
  mediaFileId: number | null;
  linkUrl: string | null;
  seconds: number;
  naturalSeconds: number | null;
}

export interface ProgramPlaylist {
  program: { id: number; name: string };
  pollSeconds: number;
  items: ProgramPlaylistItem[];
}

// Busca e retorna get Poll Seconds para uso pela aplicacao.
function getPollSeconds(currentSecondOfDay: number, nextTransitionSecond: number | null): number {
  if (nextTransitionSecond === null) return MAX_POLL_SECONDS;
  return Math.min(MAX_POLL_SECONDS, Math.max(1, Math.ceil(nextTransitionSecond - currentSecondOfDay)));
}

// Cria ou converte to Playlist Items para o formato esperado.
function toPlaylistItems(
  program: ProgramView,
  turnSecondsByPublicationId: ReadonlyMap<number, number>,
): ProgramPlaylistItem[] {
  if (!program.active) return [];

  const items: ProgramPlaylistItem[] = [];
  for (const entry of program.entries) {
    const turnSeconds = turnSecondsByPublicationId.get(entry.publicationId);
    if (entry.publicationStatus !== 'READY' || turnSeconds === undefined) continue;

    const display = resolveScheduledDisplay({
      publicationType: entry.publicationType,
      turnSeconds,
      displaySeconds: entry.displaySeconds,
      originalDurationSeconds: entry.originalDurationSeconds,
    });
    items.push({
      entryId: entry.id,
      publicationId: entry.publicationId,
      title: entry.publicationTitle,
      content: entry.publicationContent,
      type: entry.publicationType,
      mediaFileId: entry.mediaFileId,
      linkUrl: entry.linkUrl,
      seconds: display.seconds,
      naturalSeconds: display.naturalSeconds,
    });
  }
  return items;
}

@Injectable()
export class GetPlaylistUseCase {
  // Inicializa a classe GetPlaylistUseCase e suas dependencias.
  constructor(
    private readonly access: PlayerAccess,
    private readonly schedule: ScheduleRepository,
    private readonly clock: Clock,
  ) {}

  // Executa o caso de uso e retorna o resultado da operacao.
  async execute(input: { token: string }): Promise<ProgramPlaylist> {
    const program = await this.access.assertValid(input.token);
    const instant = this.clock.now();
    const now = toLocalMoment(instant);
    const snapshot = await this.schedule.findPlayerSnapshot(program.id, now.date, now.minuteOfDay);
    const turnSecondsByPublicationId = snapshot.turnSecondsByPublicationId;
    const currentSecondOfDay = now.minuteOfDay * 60 + instant.getSeconds();
    const nextTransitionSecond = snapshot.nextBoundaryMinute === null
      ? null
      : snapshot.nextBoundaryMinute * 60;

    return {
      program: { id: program.id, name: program.name },
      pollSeconds: getPollSeconds(currentSecondOfDay, nextTransitionSecond),
      items: toPlaylistItems(program, turnSecondsByPublicationId),
    };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
