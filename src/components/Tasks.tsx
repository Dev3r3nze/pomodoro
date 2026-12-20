import { CalendarArrowUp, Crosshair, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { addTask, editTask, moveTask, removeTask, reorderTask, setDone, type Task } from '../lib/data';
import { isDay, type Day } from '../lib/dates';
import { tramos } from '../lib/format';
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

export function TaskList({ tasks, empty, activeId, onSelect, today }: ListProps) {
  const [editing, setEditing] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);

  if (!tasks.length) return <p className="empty">{empty}</p>;

  const move = (id: string, index: number) => update((d) => reorderTask(d, id, index));

  return (
    <ul className="tasks">
      <AnimatePresence initial={false}>
        {tasks.map((task, index) => (
          <motion.li
            key={task.id}
            layout="position"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className={['task', task.done && 'is-done', task.id === activeId && 'is-active', dragged === task.id && 'is-dragged']
              .filter(Boolean)
              .join(' ')}
          >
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
                  if (dragged !== task.id) move(dragged, index);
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
                    move(task.id, index + (e.key === 'ArrowUp' ? -1 : 1));
                  }}
                >
                  <GripVertical />
                </button>
                <label className="task-check">
                  <input type="checkbox" checked={task.done} onChange={(e) => update((d) => setDone(d, task.id, e.target.checked, Date.now()))} />
                  <span className="task-title">{task.title}</span>
                </label>
                <span className="task-count" title={`${task.spent} de ${tramos(task.estimate)}`}>
                  {task.spent}/{task.estimate}
                </span>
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
        ))}
      </AnimatePresence>
    </ul>
  );
}
