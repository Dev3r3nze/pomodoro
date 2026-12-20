import type { Data, SessionRecord, Task } from './data';
import { isRecord, isTask } from './storage';

export interface Backup {
  app: 'pomodoro';
  version: 2;
  exportedAt: string;
  tasks: Task[];
  history: SessionRecord[];
}

export function toBackup(data: Data, now: number): string {
  const backup: Backup = {
    app: 'pomodoro',
    version: 2,
    exportedAt: new Date(now).toISOString(),
    tasks: data.tasks,
    history: data.history,
  };
  return JSON.stringify(backup, null, 2);
}

/** Valida el archivo completo: o entra todo o no entra nada. */
export function parseBackup(text: string): Backup {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  const v = value as Partial<Backup> | null;
  if (!v || v.app !== 'pomodoro' || v.version !== 2 || !Array.isArray(v.tasks) || !Array.isArray(v.history)) {
    throw new Error('No es una copia de Pomodoro (versión 2).');
  }
  const badTasks = v.tasks.filter((t) => !isTask(t)).length;
  const badRecords = v.history.filter((r) => !isRecord(r)).length;
  if (badTasks || badRecords) {
    throw new Error(`El archivo está dañado: ${badTasks} tareas y ${badRecords} sesiones no son válidas.`);
  }
  if (new Set(v.tasks.map((t) => t.id)).size !== v.tasks.length) {
    throw new Error('El archivo tiene tareas con el mismo identificador.');
  }
  return v as Backup;
}

/** Sustituye tareas e historial; la sesión en curso no se toca. */
export function applyBackup(data: Data, backup: Backup): Data {
  return { ...data, tasks: backup.tasks, history: backup.history, activeTaskId: null };
}
