import { toDay, type Day } from './dates';
import * as timer from './timer';
import type { Session } from './timer';

export interface Task {
  id: string;
  title: string;
  day: Day;
  estimate: number;
  /** Tramos de concentración realmente dedicados. */
  spent: number;
  done: boolean;
  doneAt: number | null;
  order: number;
}

export interface SessionRecord {
  id: string;
  day: Day;
  startedAt: number;
  durationMs: number;
  focusMinutes: number;
  tramos: number;
  tasksDone: string[];
}

export interface Data {
  version: 2;
  tasks: Task[];
  history: SessionRecord[];
  activeTaskId: string | null;
  session: Session | null;
}

export const emptyData = (): Data => ({ version: 2, tasks: [], history: [], activeTaskId: null, session: null });

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const clampEstimate = (n: number) => (Number.isFinite(n) ? Math.min(99, Math.max(1, Math.round(n))) : 1);

export function tasksOfDay(data: Data, day: Day): Task[] {
  return data.tasks.filter((t) => t.day === day).sort((a, b) => a.order - b.order);
}

/** Tarea a la que suman los tramos: la elegida si sigue pendiente hoy; si no, la primera pendiente. */
export function activeTask(data: Data, today: Day): Task | null {
  const pending = tasksOfDay(data, today).filter((t) => !t.done);
  return pending.find((t) => t.id === data.activeTaskId) ?? pending[0] ?? null;
}

const nextOrder = (data: Data, day: Day) => tasksOfDay(data, day).reduce((max, t) => Math.max(max, t.order + 1), 0);

export function addTask(data: Data, title: string, estimate: number, day: Day, id = newId()): Data {
  const clean = title.trim();
  if (!clean) return data;
  const task: Task = {
    id,
    title: clean,
    day,
    estimate: clampEstimate(estimate),
    spent: 0,
    done: false,
    doneAt: null,
    order: nextOrder(data, day),
  };
  return { ...data, tasks: [...data.tasks, task] };
}

const patch = (data: Data, id: string, fn: (t: Task) => Task): Data => ({
  ...data,
  tasks: data.tasks.map((t) => (t.id === id ? fn(t) : t)),
});

export function editTask(data: Data, id: string, changes: { title?: string; estimate?: number }): Data {
  return patch(data, id, (t) => ({
    ...t,
    title: changes.title?.trim() || t.title,
    estimate: changes.estimate === undefined ? t.estimate : clampEstimate(changes.estimate),
  }));
}

export function setDone(data: Data, id: string, done: boolean, now: number): Data {
  return patch(data, id, (t) => ({ ...t, done, doneAt: done ? now : null }));
}

export function removeTask(data: Data, id: string): Data {
  return { ...data, tasks: data.tasks.filter((t) => t.id !== id) };
}

export function moveTask(data: Data, id: string, day: Day): Data {
  const task = data.tasks.find((t) => t.id === id);
  if (!task || task.day === day) return data;
  const order = nextOrder(data, day);
  return patch(data, id, (t) => ({ ...t, day, order }));
}

/** Pasa a `today` todas las pendientes de días anteriores, o solo las indicadas. */
export function bringToToday(data: Data, today: Day, ids?: string[]): Data {
  return overdue(data, today)
    .filter((t) => !ids || ids.includes(t.id))
    .reduce((acc, t) => moveTask(acc, t.id, today), data);
}

export function overdue(data: Data, today: Day): Task[] {
  return data.tasks
    .filter((t) => !t.done && t.day < today)
    .sort((a, b) => a.day.localeCompare(b.day) || a.order - b.order);
}

/** Coloca `id` en la posición `index` entre las tareas de su día. */
export function reorderTask(data: Data, id: string, index: number): Data {
  const task = data.tasks.find((t) => t.id === id);
  if (!task) return data;
  const ids = tasksOfDay(data, task.day).map((t) => t.id).filter((x) => x !== id);
  ids.splice(Math.max(0, Math.min(ids.length, index)), 0, id);
  return { ...data, tasks: data.tasks.map((t) => (t.day === task.day ? { ...t, order: ids.indexOf(t.id) } : t)) };
}

export function start(data: Data, now: number): Data {
  return data.session ? data : { ...data, session: timer.startSession(now) };
}

export function togglePause(data: Data, now: number): Data {
  const s = data.session;
  if (!s) return data;
  return { ...data, session: s.pausedAt === null ? timer.pause(s, now) : timer.resume(s, now) };
}

/** Vence tramos y suma cada tramo de concentración a la tarea activa. */
export function sync(data: Data, now: number): { data: Data; ended: number } {
  if (!data.session) return { data, ended: 0 };
  const { session, focusDone, ended } = timer.advance(data.session, now);
  if (!ended) return { data, ended: 0 };
  let next: Data = { ...data, session };
  const target = activeTask(data, toDay(data.session.endsAt));
  if (target && focusDone) next = patch(next, target.id, (t) => ({ ...t, spent: t.spent + focusDone }));
  return { data: next, ended };
}

export interface Summary extends SessionRecord {
  pending: string[];
}

/** Cierra la sesión: guarda el registro y deja las tareas como están. */
export function finish(data: Data, now: number): { data: Data; summary: Summary | null } {
  const synced = sync(data, now).data;
  const s = synced.session;
  if (!s) return { data: synced, summary: null };
  const record: SessionRecord = {
    id: newId(),
    day: toDay(s.startedAt),
    startedAt: s.startedAt,
    durationMs: timer.sessionMs(s, now),
    focusMinutes: Math.floor(timer.focusMs(s, now) / 60_000),
    tramos: s.completed,
    tasksDone: synced.tasks.filter((t) => t.done && (t.doneAt ?? 0) >= s.startedAt).map((t) => t.title),
  };
  const pending = tasksOfDay(synced, toDay(now)).filter((t) => !t.done).map((t) => t.title);
  return {
    data: { ...synced, session: null, history: [...synced.history, record] },
    summary: { ...record, pending },
  };
}

export interface DayLoad {
  /** Tramos estimados de las tareas del día. */
  planned: number;
  tasks: number;
  done: number;
  /** Tramos completados según el historial. */
  worked: number;
  focusMinutes: number;
}

export function dayLoads(data: Data): Map<Day, DayLoad> {
  const map = new Map<Day, DayLoad>();
  const get = (day: Day) => {
    let load = map.get(day);
    if (!load) map.set(day, (load = { planned: 0, tasks: 0, done: 0, worked: 0, focusMinutes: 0 }));
    return load;
  };
  for (const t of data.tasks) {
    const load = get(t.day);
    load.planned += t.estimate;
    load.tasks += 1;
    if (t.done) load.done += 1;
  }
  for (const r of data.history) {
    const load = get(r.day);
    load.worked += r.tramos;
    load.focusMinutes += r.focusMinutes;
  }
  return map;
}
