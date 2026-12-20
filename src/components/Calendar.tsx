import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useRef, type KeyboardEvent } from 'react';
import type { DayLoad } from '../lib/data';
import { fromDay, monthGrid, toDay, type Day } from '../lib/dates';
import { tramos } from '../lib/format';

const WEEKDAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

const addDays = (day: Day, n: number): Day => {
  const d = fromDay(day);
  d.setDate(d.getDate() + n);
  return toDay(d);
};

/** Intensidad por tramos trabajados (idea del `heatmap` de Bklit). */
const level = (worked: number) => (worked === 0 ? 0 : worked < 3 ? 1 : worked < 6 ? 2 : 3);

interface Props {
  loads: Map<Day, DayLoad>;
  today: Day;
  selected: Day;
  onSelect: (day: Day) => void;
}

export function Calendar({ loads, today, selected, onSelect }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  const month = fromDay(selected);
  const days = monthGrid(month.getFullYear(), month.getMonth());
  // Al cambiar de mes, la cuadrícula entra desde el lado hacia el que se avanza.
  const monthKey = selected.slice(0, 7);
  const [shown, setShown] = useState({ month: monthKey, direction: 0 });
  if (shown.month !== monthKey) setShown({ month: monthKey, direction: monthKey > shown.month ? 1 : -1 });
  const title = month.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  const shiftMonth = (n: number) => {
    const first = new Date(month.getFullYear(), month.getMonth() + n, 1);
    const sameMonthAsToday = toDay(first).slice(0, 7) === today.slice(0, 7);
    onSelect(sameMonthAsToday ? today : toDay(first));
  };

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = addDays(selected, step);
    onSelect(next);
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus());
  };

  return (
    <div className="calendar">
      <div className="calendar-nav">
        <button type="button" className="icon-btn" aria-label="Mes anterior" onClick={() => shiftMonth(-1)}>
          <ChevronLeft />
        </button>
        <h3 aria-live="polite">{title}</h3>
        <button type="button" className="icon-btn" aria-label="Mes siguiente" onClick={() => shiftMonth(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="calendar-week" aria-hidden="true">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d === 'miércoles' ? 'X' : d[0]!.toUpperCase()}</span>
        ))}
      </div>
      <motion.div
        key={monthKey}
        className="calendar-grid"
        ref={grid}
        onKeyDown={onKey}
        initial={shown.direction ? { opacity: 0, x: shown.direction * 28 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        {days.map((day) => {
          const load = loads.get(day);
          const outside = day.slice(0, 7) !== selected.slice(0, 7);
          const label = [
            fromDay(day).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
            load?.planned ? `${tramos(load.planned)} planificados` : 'sin tareas',
            load?.worked ? `${tramos(load.worked)} trabajados` : '',
          ]
            .filter(Boolean)
            .join(', ');
          return (
            <button
              key={day}
              type="button"
              data-day={day}
              tabIndex={day === selected ? 0 : -1}
              aria-pressed={day === selected}
              aria-current={day === today ? 'date' : undefined}
              aria-label={label}
              title={label}
              className={`day level-${level(load?.worked ?? 0)}${outside ? ' is-outside' : ''}${day < today ? ' is-past' : ''}`}
              onClick={() => onSelect(day)}
            >
              <span>{Number(day.slice(8))}</span>
              {/* La clave reinicia la animación: la cifra salta cuando cambia la carga del día. */}
              <small key={load?.planned ?? 0}>{load?.planned || ''}</small>
            </button>
          );
        })}
      </motion.div>
      <p className="calendar-legend">
        <span>
          <small>2</small> tramos planificados
        </span>
        <span>
          <i className="level-1" />
          <i className="level-2" />
          <i className="level-3" /> trabajado
        </span>
      </p>
    </div>
  );
}
