export type Mode = 'focus' | 'shortBreak' | 'longBreak';

export const DURATION: Record<Mode, number> = {
  focus: 25 * 60_000,
  shortBreak: 5 * 60_000,
  longBreak: 15 * 60_000,
};
export const LONG_BREAK_EVERY = 4;

/** Si nadie miró la app durante más de esto tras acabar un tramo, se pausa en lugar de encadenar. */
export const AWAY_LIMIT = 30 * 60_000;

export interface Session {
  startedAt: number;
  mode: Mode;
  /** Fin del tramo en curso; solo válido si no está en pausa. */
  endsAt: number;
  pausedAt: number | null;
  /** Total de pausas ya cerradas. */
  pausedMs: number;
  completed: number;
}

export function startSession(now: number): Session {
  return { startedAt: now, mode: 'focus', endsAt: now + DURATION.focus, pausedAt: null, pausedMs: 0, completed: 0 };
}

export function remainingMs(s: Session, now: number): number {
  // El tope evita mostrar 25:01 si el reloj de la interfaz va unos milisegundos por detrás.
  return Math.min(DURATION[s.mode], Math.max(0, s.endsAt - (s.pausedAt ?? now)));
}

export function sessionMs(s: Session, now: number): number {
  return Math.max(0, (s.pausedAt ?? now) - s.startedAt - s.pausedMs);
}

/** Tiempo de concentración: tramos completos más la parte hecha del actual. */
export function focusMs(s: Session, now: number): number {
  const partial = s.mode === 'focus' ? DURATION.focus - remainingMs(s, now) : 0;
  return s.completed * DURATION.focus + Math.max(0, partial);
}

export function progress(s: Session, now: number): number {
  return Math.min(1, Math.max(0, 1 - remainingMs(s, now) / DURATION[s.mode]));
}

export function pause(s: Session, now: number): Session {
  return s.pausedAt === null ? { ...s, pausedAt: now } : s;
}

export function resume(s: Session, now: number): Session {
  if (s.pausedAt === null) return s;
  const gap = now - s.pausedAt;
  return { ...s, pausedAt: null, pausedMs: s.pausedMs + gap, endsAt: s.endsAt + gap };
}

function nextMode(mode: Mode, completed: number): Mode {
  if (mode !== 'focus') return 'focus';
  return completed % LONG_BREAK_EVERY === 0 ? 'longBreak' : 'shortBreak';
}

/**
 * Aplica todos los tramos vencidos hasta `now`. Cada tramo empieza donde acabó el anterior,
 * así que una pestaña en segundo plano no pierde ni gana tiempo.
 */
export function advance(s: Session, now: number): { session: Session; focusDone: number; ended: number } {
  let session = s;
  let focusDone = 0;
  let ended = 0;
  // Se mide desde el primer tramo vencido: si nadie miró en este rato, solo cuenta ese.
  const away = now - s.endsAt > AWAY_LIMIT;
  while (session.pausedAt === null && now >= session.endsAt) {
    const boundary = session.endsAt;
    const completed = session.completed + (session.mode === 'focus' ? 1 : 0);
    if (session.mode === 'focus') focusDone++;
    ended++;
    const mode = nextMode(session.mode, completed);
    session = { ...session, mode, completed, endsAt: boundary + DURATION[mode] };
    if (away) session = { ...session, pausedAt: boundary };
  }
  return { session, focusDone, ended };
}

/** Duración prevista de `tramos` de concentración con sus descansos intermedios. */
export function estimatedMs(tramos: number): number {
  if (tramos <= 0) return 0;
  const longs = Math.floor((tramos - 1) / LONG_BREAK_EVERY);
  const shorts = tramos - 1 - longs;
  return tramos * DURATION.focus + longs * DURATION.longBreak + shorts * DURATION.shortBreak;
}
