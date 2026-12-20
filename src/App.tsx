import { CalendarDays, Maximize, Minimize } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import { BackgroundButtons, useBackground } from './components/Background';
import { SessionsPanel } from './components/SessionsPanel';
import { Spotify } from './components/Spotify';
import { Summary } from './components/Summary';
import { AddTask, TaskList } from './components/Tasks';
import { MODE_LABEL, Timer } from './components/Timer';
import { notify, playIntervalEnd } from './lib/alerts';
import { activeTask, finish, sync, tasksOfDay, togglePause, type Summary as SummaryData } from './lib/data';
import { fromDay, toDay } from './lib/dates';
import { clock } from './lib/format';
import { update, useData, useMediaQuery, useNow, useSetting } from './lib/store';
import { remainingMs } from './lib/timer';

function useFullscreen() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const onChange = () => setActive(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  const toggle = () => void (active ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  return { active, toggle };
}

export function App() {
  const data = useData();
  const now = useNow();
  const today = toDay(now);
  const background = useBackground();
  const fullscreen = useFullscreen();
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [notifications] = useSetting('notifications', false);
  const session = data.session;
  const [panelOpen, setPanelOpen] = useSetting('panel', false);
  // En móvil el panel tapa la vista: lo de detrás no debe recibir el foco.
  const panelCovers = useMediaQuery('(max-width: 900px)') && panelOpen;

  // Vence los tramos; solo la pestaña que aplica el cambio avisa.
  useEffect(() => {
    if (!session || session.pausedAt !== null || now < session.endsAt) return;
    let message = '';
    update((current) => {
      const result = sync(current, now);
      const s = result.data.session;
      if (result.ended && s) message = `Ahora: ${MODE_LABEL[s.mode].toLowerCase()}`;
      return result.data;
    });
    if (message) {
      playIntervalEnd();
      if (notifications) notify(message);
    }
  }, [now, session, notifications]);

  useEffect(() => {
    if (!session) document.title = 'Pomodoro · Listo';
    else {
      const time = clock(remainingMs(session, now));
      document.title = session.pausedAt === null ? `${time} · ${MODE_LABEL[session.mode]}` : `Pausado · ${time}`;
    }
  }, [now, session]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, button, a, dialog, [contenteditable]')) return;
      e.preventDefault();
      update((d) => togglePause(d, Date.now()));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const end = () => {
    let result: SummaryData | null = null;
    update((current) => {
      const out = finish(current, Date.now());
      result = out.summary;
      return out.data;
    });
    setSummary(result);
  };

  const tasks = tasksOfDay(data, today);
  const active = activeTask(data, today);

  return (
    <MotionConfig reducedMotion="user">
      {background.url && <div className="backdrop" style={{ backgroundImage: `url("${background.url}")` }} />}
      <div className={`app${background.url ? ' has-bg' : ''}`}>
        <SessionsPanel data={data} today={today} open={panelOpen} onClose={() => setPanelOpen(false)} />
        <div className="stage" inert={panelCovers}>
          <header className="topbar">
            <button type="button" className="btn btn-quiet" aria-expanded={panelOpen} aria-controls="sessions-panel" onClick={() => setPanelOpen(!panelOpen)}>
              <CalendarDays /> Sesiones
            </button>
            <div className="topbar-group">
              <BackgroundButtons background={background} />
              <button
                type="button"
                className="icon-btn"
                title={fullscreen.active ? 'Salir de pantalla completa' : 'Pantalla completa'}
                aria-label={fullscreen.active ? 'Salir de pantalla completa' : 'Pantalla completa'}
                onClick={fullscreen.toggle}
              >
                {fullscreen.active ? <Minimize /> : <Maximize />}
              </button>
            </div>
          </header>

          <main className="column">
            <Timer data={data} now={now} today={today} onFinish={end} />
            <section className="today" aria-labelledby="today-title">
              <h2 id="today-title">
                Tareas de hoy
                <span>{fromDay(today).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
              </h2>
              <AddTask day={today} placeholder="¿Qué vas a hacer?" />
              <div className="today-list">
                <TaskList
                  tasks={tasks}
                  empty="Añade una tarea y estima cuántos tramos te llevará."
                  activeId={active?.id ?? null}
                  onSelect={(id) => update((d) => ({ ...d, activeTaskId: id }))}
                />
              </div>
            </section>
          </main>
          <Spotify />
        </div>
      </div>
      {summary && <Summary summary={summary} onClose={() => setSummary(null)} />}
    </MotionConfig>
  );
}
