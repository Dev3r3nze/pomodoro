import { addTask, emptyData, setDone, type Data, type SessionRecord, type Task } from './data';
import { isDay, toDay } from './dates';
import type { Session } from './timer';

export const DATA_KEY = 'pomodoro.data.v2';
export const LEGACY_TASKS_KEY = 'pomodoro.tasks.v1';

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

export function isTask(v: unknown): v is Task {
  return (
    isObj(v) &&
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    v.title.trim() !== '' &&
    isDay(v.day) &&
    isCount(v.estimate) &&
    v.estimate >= 1 &&
    isCount(v.spent) &&
    typeof v.done === 'boolean' &&
    (v.doneAt === null || isCount(v.doneAt)) &&
    isCount(v.order)
  );
}

export function isRecord(v: unknown): v is SessionRecord {
  return (
    isObj(v) &&
    typeof v.id === 'string' &&
    isDay(v.day) &&
    isCount(v.startedAt) &&
    isCount(v.durationMs) &&
    isCount(v.focusMinutes) &&
    isCount(v.tramos) &&
    isStrings(v.tasksDone)
  );
}

function isSession(v: unknown): v is Session {
  return (
    isObj(v) &&
    isCount(v.startedAt) &&
    (v.mode === 'focus' || v.mode === 'shortBreak' || v.mode === 'longBreak') &&
    isCount(v.endsAt) &&
    (v.pausedAt === null || isCount(v.pausedAt)) &&
    isCount(v.pausedMs) &&
    isCount(v.completed)
  );
}

function parse(raw: string): Data | null {
  try {
    const v: unknown = JSON.parse(raw);
    if (!isObj(v) || v.version !== 2 || !Array.isArray(v.tasks) || !Array.isArray(v.history)) return null;
    return {
      version: 2,
      tasks: v.tasks.filter(isTask),
      history: v.history.filter(isRecord),
      activeTaskId: typeof v.activeTaskId === 'string' ? v.activeTaskId : null,
      session: isSession(v.session) ? v.session : null,
    };
  } catch {
    return null;
  }
}

/** Convierte las tareas de la versión anterior; `null` si no hay o no se pueden leer. */
export function migrateV1(raw: string | null, now: number): Data | null {
  if (!raw) return null;
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return null;
    return list.reduce<Data>((data, item) => {
      if (!isObj(item) || typeof item.title !== 'string') return data;
      const id = typeof item.id === 'string' ? item.id : undefined;
      const next = addTask(data, item.title, Number(item.estimate), toDay(now), id);
      const added = next.tasks[data.tasks.length];
      return added && item.done === true ? setDone(next, added.id, true, now) : next;
    }, emptyData());
  } catch {
    return null;
  }
}

/** Lee los datos; la primera vez migra la v1 sin borrar la clave antigua. */
export function load(store: Store, now: number): Data {
  const raw = store.getItem(DATA_KEY);
  if (raw !== null) {
    const data = parse(raw);
    if (data) return data;
    // Ilegible: se aparta una copia antes de que un guardado la pise.
    store.setItem(`${DATA_KEY}.bak`, raw);
  }
  const migrated = migrateV1(store.getItem(LEGACY_TASKS_KEY), now);
  if (!migrated) return emptyData();
  try {
    save(store, migrated);
  } catch {
    // Sin cuota: se trabaja en memoria y la v1 sigue intacta.
  }
  return migrated;
}

export function save(store: Store, data: Data): void {
  store.setItem(DATA_KEY, JSON.stringify(data));
}
