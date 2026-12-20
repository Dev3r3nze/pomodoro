/** Día en hora LOCAL, `YYYY-MM-DD`. No usar toISOString (es UTC). */
export type Day = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function toDay(date: Date | number): Day {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromDay(day: Day): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
}

export function isDay(value: unknown): value is Day {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && toDay(fromDay(value)) === value;
}

/** Celdas del mes con semana en lunes; incluye los días de relleno de meses vecinos. */
export function monthGrid(year: number, month: number): Day[] {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const cells = Math.ceil((lead + length) / 7) * 7;
  return Array.from({ length: cells }, (_, i) => toDay(new Date(year, month, 1 - lead + i)));
}
