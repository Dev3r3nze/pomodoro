import { CalendarArrowUp, Crosshair, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { addTask, editTask, moveTask, removeTask, reorderTask, setDone, type Task } from '../lib/data';
import { fromDay, isDay, type Day } from '../lib/dates';
import { tramos } from '../lib/format';
import { burst } from '../lib/particles';
import { update } from '../lib/store';

export function AddTask({ day, placeholder }: { day: Day; placeholder: string }) {
  const [title, setTitle] = useState('');
  const [estimate, setEstimate] = useState('1');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    update((d) => addTask(d, title, Number(estimate), day));
    setTitle('');
    setEstimate('1');
  };

  return (
    <form className="add-task" onSubmit={submit}>
      <input className="field" aria-label="Título de la tarea" placeholder={placeholder} value={title} onChange={(e) => setTitle(e.target.value)} />
      <label className="estimate">
        <input
          className="field"
          type="number"
          min={1}
          max={99}
          aria-label="Tramos estimados"
          value={estimate}
          onChange={(e) => setEstimate(e.target.value)}
        />
        <span aria-hidden="true">tramos</span>
      </label>
      <button type="submit" className="btn" disabled={!title.trim()}>
        <Plus /> <span className="btn-label">Añadir</span>
      </button>
    </form>
  );
}

function Editor({ task, movable, onClose }: { task: Task; movable: boolean; onClose: () => void }) {
  const [title, setTitle] = useState(task.title);
  const [estimate, setEstimate] = useState(String(task.estimate));
  const [day, setDay] = useState(task.day);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    update((d) => {
      const edited = editTask(d, task.id, { title, estimate: Number(estimate) });
      return isDay(day) ? moveTask(edited, task.id, day) : edited;
    });
    onClose();
  };

  return (
    <div className="task-unfold">
      <form className="task-editor" onSubmit={submit} onKeyDown={(e) => {
          if (e.key !== 'Escape') return;
          e.preventDefault(); // que no cierre también el panel
          onClose();
        }}
      >
        <input className="field" autoFocus required aria-label="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
        <label className="estimate">
          <input className="field" type="number" min={1} max={99} aria-label="Tramos estimados" value={estimate} onChange={(e) => setEstimate(e.target.value)} />
          <span aria-hidden="true">tramos</span>
        </label>
        {movable && (
          <label className="task-day">
            <span>Día</span>
            <input className="field" type="date" required value={day} onChange={(e) => setDay(e.target.value)} />
          </label>
        )}
        <div className="task-editor-actions">
          <button type="submit" className="btn btn-primary">
            Guardar
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

/** Un punto por tramo estimado; se rellenan con los dedicados. Con muchos tramos basta la cifra. */
function Progress({ task }: { task: Task }) {
  return (
    <span className="task-progress" title={`${task.spent} de ${tramos(task.estimate)}`}>
      {task.estimate <= 6 && (
        <span className="pips" aria-hidden="true">
          {Array.from({ length: task.estimate }, (_, i) => (
            <i key={i} className={i < task.spent ? 'is-full' : undefined} />
          ))}
        </span>
      )}
      {task.spent}/{task.estimate}
    </span>
  );
}

interface ListProps {
  tasks: Task[];
  empty: string;
  /** Tarea a la que suman los tramos (solo en la vista de hoy). */
  activeId?: string | null;
  onSelect?: (id: string) => void;
  /** Permite cambiar de día y traer a hoy (panel de sesiones). */
  today?: Day;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function TaskList({ tasks, empty, activeId, onSelect, today }: ListProps) {
  const [editing, setEditing] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  // Al marcar una tarea, la lista espera a que se vea el tachado antes de recolocarse.
  const [settling, setSettling] = useState(false);

  const pending = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);
  // Las posiciones solo se miden cuando cambia el orden, no en cada tic del reloj.
  const layoutKey = [...pending.map((t) => t.id), '|', ...done.map((t) => t.id), activeId].join();
  const layout = { duration: 0.35, ease: EASE, delay: settling ? 0.3 : 0 };

  /** Coloca `id` en el sitio de `target`, si están en el mismo grupo. */
  const move = (id: string, target: Task | undefined) => {
    const task = tasks.find((t) => t.id === id);
    if (!task || !target || task === target || task.done !== target.done) return;
    setSettling(false);
    update((d) => reorderTask(d, id, tasks.indexOf(target)));
  };

  const row = (task: Task, index: number, group: Task[]) => (
    <motion.li
      key={task.id}
      layout="position"
      layoutDependency={layoutKey}
      initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
      animate={{ opacity: 1, height: 'auto', transitionEnd: { overflow: 'visible' } }}
      exit={{ opacity: 0, height: 0, x: 24, overflow: 'hidden' }}
      transition={{ duration: 0.28, ease: EASE, layout }}
      className={['task', task.done && 'is-done', task.id === activeId && 'is-active', dragged === task.id && 'is-dragged'].filter(Boolean).join(' ')}
    >
      {task.id === activeId && <motion.span layoutId="active-task" layoutDependency={layoutKey} className="task-active" transition={{ layout }} />}
      <motion.span className="task-flash" aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.9, delay: 0.1 }} />
      {editing === task.id ? (
        <Editor task={task} movable={today !== undefined} onClose={() => setEditing(null)} />
      ) : (
        <div
          className="task-row"
          draggable
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', task.id);
            setDragged(task.id);
          }}
          onDragEnd={() => setDragged(null)}
          onDragOver={(e) => {
            if (!dragged) return;
            e.preventDefault();
            move(dragged, task);
          }}
          onDrop={(e) => e.preventDefault()}
        >
          <button
            type="button"
            className="grip"
            aria-label={`Reordenar «${task.title}» con las flechas arriba y abajo`}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
              e.preventDefault();
              move(task.id, group[index + (e.key === 'ArrowUp' ? -1 : 1)]);
            }}
          >
            <GripVertical />
          </button>
          <label className="task-check">
            <input
              type="checkbox"
              className="check"
              checked={task.done}
              onChange={(e) => {
                if (e.target.checked) burst(e.target);
                setSettling(true);
                update((d) => setDone(d, task.id, e.target.checked, Date.now()));
              }}
            />
            <span className="task-text">
              <span className="task-title">{task.title}</span>
              {today !== undefined && task.day < today && !task.done && (
                <span className="task-late">{fromDay(task.day).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              )}
            </span>
          </label>
          <Progress task={task} />
          <span className="task-actions">
            {onSelect && !task.done && (
              <button
                type="button"
                className="icon-btn focus-btn"
                aria-pressed={task.id === activeId}
                aria-label={`Sumar los tramos a «${task.title}»`}
                title={task.id === activeId ? 'Los tramos suman a esta tarea' : 'Concentrarse en esta'}
                onClick={() => onSelect(task.id)}
              >
                <Crosshair />
              </button>
            )}
            {today !== undefined && task.day < today && !task.done && (
              <button type="button" className="icon-btn" aria-label={`Traer «${task.title}» a hoy`} title="Traer a hoy" onClick={() => update((d) => moveTask(d, task.id, today))}>
                <CalendarArrowUp />
              </button>
            )}
            <button type="button" className="icon-btn" aria-label={`Editar «${task.title}»`} title="Editar" onClick={() => setEditing(task.id)}>
              <Pencil />
            </button>
            <button type="button" className="icon-btn" aria-label={`Borrar «${task.title}»`} title="Borrar" onClick={() => update((d) => removeTask(d, task.id))}>
              <Trash2 />
            </button>
          </span>
        </div>
      )}
    </motion.li>
  );

  return (
    <>
      {!tasks.length && empty && <p className="empty">{empty}</p>}
      <ul className="tasks">
        <AnimatePresence initial={false}>
          {pending.map(row)}
          {done.length > 0 && (
            <motion.li
              key="done-heading"
              className="task-group"
              layout="position"
              layoutDependency={layoutKey}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, layout }}
            >
              Hechas <span>{done.length}</span>
            </motion.li>
          )}
          {done.map(row)}
        </AnimatePresence>
      </ul>
    </>
  );
}
