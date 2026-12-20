import { Pause, Play, Square } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { start, tasksOfDay, togglePause, type Data } from '../lib/data';
import { clock, duration, tramos } from '../lib/format';
import { burst } from '../lib/particles';
import { update } from '../lib/store';
import { DURATION, estimatedMs, progress, remainingMs, sessionMs, type Mode } from '../lib/timer';
import { Counter } from './Counter';

export const MODE_LABEL: Record<Mode, string> = {
  focus: 'Concentración',
  shortBreak: 'Descanso corto',
  longBreak: 'Descanso largo',
};

interface Props {
  data: Data;
  now: number;
  today: string;
  onFinish: () => void;
}

export function Timer({ data, now, today, onFinish }: Props) {
  const s = data.session;
  const paused = s !== null && s.pausedAt !== null;
  const left = s ? remainingMs(s, now) : DURATION.focus;
  const pct = s ? progress(s, now) : 0;
  const total = tasksOfDay(data, today).reduce((sum, t) => sum + t.estimate, 0);
  const current = s ? s.completed + (s.mode === 'focus' ? 1 : 0) : 0;
  const mode = s ? MODE_LABEL[s.mode] : 'Listo para empezar';

  // Cambio de tramo con la app a la vista: una onda, y partículas si se acaba de completar concentración.
  const clockEl = useRef<HTMLParagraphElement>(null);
  const previous = useRef(s);
  const [wave, setWave] = useState(0);
  useEffect(() => {
    const before = previous.current;
    previous.current = s;
    if (!s || !before || s.startedAt !== before.startedAt || s.mode === before.mode) return;
    setWave((n) => n + 1);
    if (before.mode === 'focus' && clockEl.current) burst(clockEl.current, { count: 40, spread: 240 });
  }, [s]);

  return (
    <section className={`timer${s && s.mode !== 'focus' ? ' is-break' : ''}${paused ? ' is-paused' : ''}`} aria-label="Temporizador">
      <h1 className="timer-mode">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={mode}
            className="timer-mode-name"
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {mode}
          </motion.span>
        </AnimatePresence>
        {paused && <span className="timer-paused"> · En pausa</span>}
      </h1>
      <p ref={clockEl} className="timer-clock" role="timer" aria-label={`Quedan ${clock(left)}`}>
        {wave > 0 && <span key={wave} className="wave" aria-hidden="true" />}
        <Counter value={clock(left)} />
      </p>
      <div
        className="progress"
        role="progressbar"
        aria-label="Progreso del tramo actual"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct * 100)}
      >
        <div style={{ transform: `scaleX(${pct})` }} />
      </div>
      <div className="controls" key={s ? 'running' : 'idle'}>
        {!s ? (
          <button type="button" className="btn btn-primary btn-lg" onClick={() => update((d) => start(d, Date.now()))}>
            <Play /> Iniciar sesión
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => update((d) => togglePause(d, Date.now()))}>
              <span key={String(paused)} className="swap-icon">{paused ? <Play /> : <Pause />}</span> {paused ? 'Reanudar' : 'Pausar'}
            </button>
            <button type="button" className="btn btn-lg" onClick={onFinish}>
              <Square /> Terminar
            </button>
          </>
        )}
      </div>
      <p className="timer-meta">
        {s ? (
          <>
            <span>
              Tramo {current}
              {total > 0 && `/${total}`}
            </span>
            {total > 0 && <span>{duration(estimatedMs(total))} estimadas</span>}
            <span>{duration(sessionMs(s, now))} de sesión</span>
          </>
        ) : total > 0 ? (
          <>
            <span>{tramos(total)} para hoy</span>
            <span>{duration(estimatedMs(total))} estimadas</span>
          </>
        ) : (
          <span>25 min de concentración, 5 de descanso, 15 cada cuatro</span>
        )}
      </p>
    </section>
  );
}
