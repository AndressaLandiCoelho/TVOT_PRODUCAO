// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a rate limits.
import { MILLISECONDS_PER_SECOND, SECONDS_PER_MINUTE } from '../../../shared/domain/time-units';

export const IDENTITY_RATE_LIMIT_WINDOW_MS = SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;
export const IDENTITY_REQUESTS_PER_WINDOW = 60;
export const LOGIN_ATTEMPTS_PER_WINDOW = 5;
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
