/** `mm:ss` redondeando hacia arriba, para que 00:00 solo aparezca al acabar. */
export function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function duration(ms: number): string {
  const min = Math.floor(Math.max(0, ms) / 60_000);
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export const tramos = (n: number) => `${n} ${n === 1 ? 'tramo' : 'tramos'}`;
