import { Download, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { applyBackup, parseBackup, toBackup, type Backup } from '../lib/backup';
import { bringToToday, dayLoads, overdue, tasksOfDay, type Data } from '../lib/data';
import { fromDay, type Day } from '../lib/dates';
import { duration, tramos } from '../lib/format';
import { update, useSetting } from '../lib/store';
import { Calendar } from './Calendar';
import { Dialog } from './Dialog';
import { AddTask, TaskList } from './Tasks';

function Backups({ data }: { data: Data }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState('');

  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([toBackup(data, Date.now())], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `pomodoro-${new Date().toLocaleDateString('sv-SE')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const read = async (file: File) => {
    setMessage('');
    try {
      setPending(parseBackup(await file.text()));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo leer el archivo.');
    }
  };

  return (
    <section className="backups" aria-label="Copia de seguridad">
      <div>
        <button type="button" className="btn" onClick={exportFile}>
          <Download /> Exportar
        </button>
        <button type="button" className="btn" onClick={() => input.current?.click()}>
          <Upload /> Importar
        </button>
      </div>
      <p role="status">{message || 'La copia incluye tareas e historial, no el fondo.'}</p>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void read(file);
        }}
      />
      {pending && (
        <Dialog label="Confirmar importación" onClose={() => setPending(null)}>
          <h2>¿Sustituir tus datos?</h2>
          <p>
            Se borrarán {data.tasks.length} tareas y {data.history.length} sesiones guardadas, y se cargarán {pending.tasks.length} tareas y{' '}
            {pending.history.length} sesiones del archivo.
          </p>
          <div className="dialog-actions">
            <button type="button" className="btn" autoFocus onClick={() => setPending(null)}>
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                update((d) => applyBackup(d, pending));
                setPending(null);
                setMessage('Copia importada.');
              }}
            >
              Sustituir
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
}

function NotificationSetting() {
  const [enabled, setEnabled] = useSetting('notifications', false);
  const [blocked, setBlocked] = useState(false);
  if (!('Notification' in window)) return null;

  const toggle = async (on: boolean) => {
    setBlocked(false);
    if (!on) return setEnabled(false);
    const permission = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    setEnabled(permission === 'granted');
    setBlocked(permission === 'denied');
  };

  return (
    <div className="setting">
      <label>
        <input type="checkbox" checked={enabled && Notification.permission === 'granted'} onChange={(e) => void toggle(e.target.checked)} />
        Avisarme al acabar cada tramo
      </label>
      {blocked && <p role="alert">El navegador tiene bloqueadas las notificaciones de este sitio. Actívalas en sus permisos.</p>}
    </div>
  );
}

interface Props {
  data: Data;
  today: Day;
  open: boolean;
  onClose: () => void;
}

export function SessionsPanel({ data, today, open, onClose }: Props) {
  const [chosen, setChosen] = useState<Day | null>(null);
  const selected = chosen ?? today;
  const close = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(open);

  // En móvil el panel tapa todo: al abrirlo, el foco entra en él.
  useEffect(() => {
    if (open && !wasOpen.current && matchMedia('(max-width: 900px)').matches) close.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const late = overdue(data, today);
  const records = data.history.filter((r) => r.day === selected);
  const title =
    selected === today ? 'Hoy' : fromDay(selected).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <aside id="sessions-panel" className={`panel${open ? ' is-open' : ''}`} aria-label="Sesiones" onKeyDown={(e) => {
      // Escape dentro de un diálogo o del editor no cierra el panel.
      if (e.key === 'Escape' && !e.defaultPrevented && !(e.target as Element).closest('dialog')) onClose();
    }}>
      <div className="panel-inner">
        <header className="panel-head">
          <h2>Sesiones</h2>
          <button ref={close} type="button" className="icon-btn" aria-label="Cerrar panel de sesiones" onClick={onClose}>
            <X />
          </button>
        </header>

        <Calendar loads={dayLoads(data)} today={today} selected={selected} onSelect={(d) => setChosen(d === today ? null : d)} />

        <section className="day-detail" aria-labelledby="day-title">
          <h3 id="day-title">{title}</h3>
          <AddTask key={selected} day={selected} placeholder="Nueva tarea para este día" />
          <TaskList tasks={tasksOfDay(data, selected)} empty="Sin tareas este día." today={today} />
          {records.length > 0 && (
            <ul className="records">
              {records.map((r) => (
                <li key={r.id}>
                  <strong>{new Date(r.startedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</strong>{' '}
                  {tramos(r.tramos)} · {r.focusMinutes} min de concentración · {duration(r.durationMs)} de sesión
                  {r.tasksDone.length > 0 && <span>Hechas: {r.tasksDone.join(', ')}</span>}
                </li>
              ))}
            </ul>
          )}
        </section>

        {selected === today && late.length > 0 && (
          <section className="overdue" aria-labelledby="overdue-title">
            <div>
              <h3 id="overdue-title">Pendientes de otros días</h3>
              <button type="button" className="btn" onClick={() => update((d) => bringToToday(d, today))}>
                Traer a hoy
              </button>
            </div>
            <TaskList tasks={late} empty="" today={today} />
          </section>
        )}

        <NotificationSetting />
        <Backups data={data} />
      </div>
    </aside>
  );
}
