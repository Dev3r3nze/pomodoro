import { describe, expect, it } from 'vitest';
import { applyBackup, parseBackup, toBackup } from './backup';
import * as d from './data';
import { isDay, monthGrid, toDay } from './dates';
import { clock, duration } from './format';
import { DATA_KEY, LEGACY_TASKS_KEY, load, save, type Store } from './storage';
import * as t from './timer';

const MIN = 60_000;
const NOW = new Date(2026, 11, 20, 10, 0).getTime();
const TODAY = '2026-12-20';

function memory(init: Record<string, string> = {}): Store & { map: Map<string, string> } {
  const map = new Map(Object.entries(init));
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

const withTasks = (...titles: string[]) =>
  titles.reduce((data, title) => d.addTask(data, title, 2, TODAY, title), d.emptyData());

describe('fechas', () => {
  it('usa el día local, no UTC', () => {
    expect(toDay(new Date(2026, 0, 1, 0, 30))).toBe('2026-01-01');
    expect(toDay(new Date(2026, 0, 1, 23, 30))).toBe('2026-01-01');
  });
  it('rechaza fechas imposibles', () => {
    expect(isDay('2026-02-30')).toBe(false);
    expect(isDay('2026-02-28')).toBe(true);
  });
  it('monta el mes empezando en lunes', () => {
    const grid = monthGrid(2026, 11);
    expect(grid[0]).toBe('2026-11-30');
    expect(grid.length % 7).toBe(0);
    expect(grid).toContain('2026-12-31');
  });
});

describe('timer', () => {
  it('encadena 25/5 y el descanso largo de 15 tras el cuarto tramo', () => {
    let s = t.startSession(0);
    const modes: t.Mode[] = [];
    for (let i = 0; i < 8; i++) {
      s = t.advance(s, s.endsAt).session;
      modes.push(s.mode);
    }
    expect(modes).toEqual(['shortBreak', 'focus', 'shortBreak', 'focus', 'shortBreak', 'focus', 'longBreak', 'focus']);
    expect(t.DURATION.longBreak).toBe(15 * MIN);
    expect(s.completed).toBe(4);
  });
  it('recupera varios tramos vencidos en segundo plano sin derivar', () => {
    const { session, focusDone, ended } = t.advance(t.startSession(0), 55 * MIN);
    expect({ focusDone, ended, mode: session.mode }).toEqual({ focusDone: 2, ended: 3, mode: 'shortBreak' });
    expect(t.remainingMs(session, 55 * MIN)).toBe(5 * MIN);
  });
  it('se pausa en vez de inventar tramos tras una ausencia larga', () => {
    const { session, focusDone } = t.advance(t.startSession(0), 8 * 60 * MIN);
    expect(focusDone).toBe(1);
    expect(session.pausedAt).toBe(25 * MIN);
    expect(t.sessionMs(session, 8 * 60 * MIN)).toBe(25 * MIN);
  });
  it('descuenta las pausas de la duración y del tramo', () => {
    let s = t.pause(t.startSession(0), 10 * MIN);
    expect(t.remainingMs(s, 60 * MIN)).toBe(15 * MIN);
    s = t.resume(s, 60 * MIN);
    expect(t.sessionMs(s, 65 * MIN)).toBe(15 * MIN);
    expect(t.remainingMs(s, 65 * MIN)).toBe(10 * MIN);
    expect(t.focusMs(s, 65 * MIN)).toBe(15 * MIN);
  });
  it('nunca muestra más que la duración del tramo', () => {
    expect(t.remainingMs(t.startSession(1000), 800)).toBe(25 * MIN);
  });
  it('estima la duración con los descansos intermedios', () => {
    expect(t.estimatedMs(0)).toBe(0);
    expect(t.estimatedMs(1)).toBe(25 * MIN);
    expect(t.estimatedMs(5)).toBe((5 * 25 + 3 * 5 + 15) * MIN);
  });
});

describe('tareas y sesión', () => {
  it('suma cada tramo de concentración a la tarea activa', () => {
    let data = d.start(withTasks('a', 'b'), NOW);
    data = d.sync(data, NOW + 25 * MIN).data;
    expect(data.tasks.map((x) => x.spent)).toEqual([1, 0]);
    data = d.sync({ ...data, activeTaskId: 'b' }, NOW + 55 * MIN).data;
    expect(data.tasks.map((x) => x.spent)).toEqual([1, 1]);
  });
  it('no cuenta dos veces un tramo ya aplicado', () => {
    const once = d.sync(d.start(withTasks('a'), NOW), NOW + 25 * MIN).data;
    expect(d.sync(once, NOW + 25 * MIN + 1)).toEqual({ data: once, ended: 0 });
  });
  it('el resumen incluye lo completado durante la sesión y conserva lo pendiente', () => {
    let data = d.start(withTasks('a', 'b'), NOW);
    data = d.setDone(data, 'a', true, NOW + MIN);
    const { data: after, summary } = d.finish(data, NOW + 12 * MIN);
    expect(summary).toMatchObject({ tasksDone: ['a'], pending: ['b'], focusMinutes: 12, tramos: 0 });
    expect(after.session).toBeNull();
    expect(after.tasks).toHaveLength(2);
    expect(after.history).toHaveLength(1);
  });
  it('no atribuye a la sesión tareas completadas antes', () => {
    const data = d.start(d.setDone(withTasks('a'), 'a', true, NOW - MIN), NOW);
    expect(d.finish(data, NOW + MIN).summary?.tasksDone).toEqual([]);
  });
  it('mueve, reordena y trae a hoy', () => {
    let data = withTasks('a', 'b', 'c');
    data = d.reorderTask(data, 'c', 0);
    expect(d.tasksOfDay(data, TODAY).map((x) => x.id)).toEqual(['c', 'a', 'b']);
    data = d.moveTask(data, 'a', '2026-12-18');
    expect(d.overdue(data, TODAY).map((x) => x.id)).toEqual(['a']);
    data = d.bringToToday(data, TODAY);
    expect(d.tasksOfDay(data, TODAY).map((x) => x.id)).toEqual(['c', 'b', 'a']);
  });
  it('calcula la carga por día con lo trabajado', () => {
    const { data } = d.finish(d.start(withTasks('a', 'b'), NOW), NOW + 25 * MIN);
    expect(d.dayLoads(data).get(TODAY)).toEqual({ planned: 4, tasks: 2, done: 0, worked: 1, focusMinutes: 25 });
  });
});

describe('almacenamiento', () => {
  const v1 = JSON.stringify([{ id: 'id-1', title: 'Leer', estimate: 3, done: true }]);

  it('migra la v1 a hoy sin borrar la clave antigua', () => {
    const store = memory({ [LEGACY_TASKS_KEY]: v1 });
    const data = load(store, NOW);
    expect(data.tasks[0]).toMatchObject({ id: 'id-1', title: 'Leer', estimate: 3, done: true, day: TODAY });
    expect(store.map.get(LEGACY_TASKS_KEY)).toBe(v1);
    expect(load(store, NOW)).toEqual(data);
  });
  it('no vuelve a migrar cuando ya hay datos v2', () => {
    const store = memory({ [LEGACY_TASKS_KEY]: v1 });
    save(store, d.emptyData());
    expect(load(store, NOW).tasks).toEqual([]);
  });
  it('aparta una copia si los datos v2 están corruptos', () => {
    const store = memory({ [DATA_KEY]: '{roto' });
    expect(load(store, NOW)).toEqual(d.emptyData());
    expect(store.map.get(`${DATA_KEY}.bak`)).toBe('{roto');
  });
  it('trabaja en memoria si no hay cuota', () => {
    const store = memory({ [LEGACY_TASKS_KEY]: v1 });
    store.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    expect(load(store, NOW).tasks).toHaveLength(1);
  });
});

describe('copias', () => {
  it('exporta e importa sin perder nada', () => {
    const { data } = d.finish(d.start(withTasks('a'), NOW), NOW + MIN);
    const restored = applyBackup(d.emptyData(), parseBackup(toBackup(data, NOW)));
    expect(restored.tasks).toEqual(data.tasks);
    expect(restored.history).toEqual(data.history);
  });
  it('rechaza archivos ajenos o dañados', () => {
    expect(() => parseBackup('x')).toThrow('JSON');
    expect(() => parseBackup('{"tasks":[]}')).toThrow('No es una copia');
    const bad = JSON.stringify({ app: 'pomodoro', version: 2, tasks: [{ id: 'a' }], history: [] });
    expect(() => parseBackup(bad)).toThrow('dañado');
  });
});

describe('formato', () => {
  it('formatea reloj y duración', () => {
    expect(clock(25 * MIN)).toBe('25:00');
    expect(clock(500)).toBe('00:01');
    expect(duration(180 * MIN)).toBe('3h');
    expect(duration(48 * MIN)).toBe('48m');
    expect(duration(75 * MIN)).toBe('1h 15m');
  });
});
