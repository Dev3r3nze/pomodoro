import type { Summary as SummaryData } from '../lib/data';
import { duration } from '../lib/format';
import { Dialog } from './Dialog';

function TaskNames({ title, names, empty }: { title: string; names: string[]; empty: string }) {
  return (
    <section>
      <h3>
        {title} <span>{names.length}</span>
      </h3>
      {names.length ? (
        <ul>
          {names.map((name, i) => (
            <li key={i}>{name}</li>
          ))}
        </ul>
      ) : (
        <p className="empty">{empty}</p>
      )}
    </section>
  );
}

export function Summary({ summary, onClose }: { summary: SummaryData; onClose: () => void }) {
  return (
    <Dialog label="Resumen de la sesión" onClose={onClose}>
      <h2>Resumen de la sesión</h2>
      <dl className="stats">
        <div>
          <dt>Duración</dt>
          <dd>{duration(summary.durationMs)}</dd>
        </div>
        <div>
          <dt>Tramos</dt>
          <dd>{summary.tramos}</dd>
        </div>
        <div>
          <dt>Concentración</dt>
          <dd>{summary.focusMinutes} min</dd>
        </div>
      </dl>
      <TaskNames title="Hechas" names={summary.tasksDone} empty="No se completó ninguna tarea." />
      <TaskNames title="Pendientes" names={summary.pending} empty="No queda nada pendiente hoy." />
      <button type="button" className="btn btn-primary" autoFocus onClick={onClose}>
        Cerrar
      </button>
    </Dialog>
  );
}
