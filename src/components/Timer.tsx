import { Pause, Play, Square } from 'lucide-react';
import { start, tasksOfDay, togglePause, type Data } from '../lib/data';
import { clock, duration, tramos } from '../lib/format';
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

  return (
    <section className={`timer${s && s.mode !== 'focus' ? ' is-break' : ''}${paused ? ' is-paused' : ''}`} aria-label="Temporizador">
      <h1 className="timer-mode">
        {mode}
        {paused && <span className="timer-paused"> · En pausa</span>}
      </h1>
      <p className="timer-clock" role="timer" aria-label={`Quedan ${clock(left)}`}>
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
      <div className="controls">
        {!s ? (
          <button type="button" className="btn btn-primary btn-lg" onClick={() => update((d) => start(d, Date.now()))}>
            <Play /> Iniciar sesión
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => update((d) => togglePause(d, Date.now()))}>
              {paused ? <Play /> : <Pause />} {paused ? 'Reanudar' : 'Pausar'}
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
