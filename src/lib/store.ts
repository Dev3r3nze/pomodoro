import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Data } from './data';
import { DATA_KEY, load, save } from './storage';

let cache: { raw: string | null; data: Data } | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): Data {
  const raw = localStorage.getItem(DATA_KEY);
  if (cache && cache.raw === raw) return cache.data;
  const data = load(localStorage, Date.now());
  cache = { raw: localStorage.getItem(DATA_KEY), data };
  return data;
}

/**
 * Cada cambio parte de lo guardado en ese momento, así dos pestañas
 * no aplican dos veces el mismo tramo ni se pisan las tareas.
 */
export function update(fn: (data: Data) => Data): void {
  const current = read();
  const next = fn(current);
  if (next === current) return;
  try {
    save(localStorage, next);
    cache = { raw: localStorage.getItem(DATA_KEY), data: next };
  } catch {
    cache = { raw: cache!.raw, data: next };
    alert('No queda espacio en el navegador: el último cambio no se ha guardado.');
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

export const useData = () => useSyncExternalStore(subscribe, read);

/** Preferencia de interfaz guardada y compartida entre pestañas. */
export function useSetting<T>(name: string, fallback: T): [T, (value: T) => void] {
  const key = `pomodoro.ui.${name}`;
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key));
  let value = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      /* valor ilegible: se usa el predeterminado */
    }
  }
  const set = (next: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* sin cuota: la preferencia no es imprescindible */
    }
    emit();
  };
  return [value, set];
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      const list = matchMedia(query);
      list.addEventListener('change', listener);
      return () => list.removeEventListener('change', listener);
    },
    () => matchMedia(query).matches,
  );
}

/** Reloj de la interfaz. */
export function useNow(intervalMs = 250): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, intervalMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [intervalMs]);
  return now;
}
