// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a scheduled display.
import { PublicationType } from '../../publications/domain/publication-type';

export interface ScheduledDisplay {
  seconds: number;
  naturalSeconds: number | null;
}

// Implementa a operacao resolve Scheduled Display.
export function resolveScheduledDisplay(input: {
  publicationType: string;
  turnSeconds: number;
  displaySeconds: number | null;
  originalDurationSeconds: number | null;
}): ScheduledDisplay {
  const isVideo = input.publicationType === PublicationType.VIDEO;
  const naturalSeconds = input.originalDurationSeconds ?? input.displaySeconds ?? 10;

  return {
    seconds: isVideo
      ? Math.min(input.turnSeconds, input.displaySeconds ?? naturalSeconds, naturalSeconds)
      : input.turnSeconds,
    naturalSeconds: isVideo ? naturalSeconds : null,
  };
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
