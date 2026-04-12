/**
   * Pomodoro app skeleton: UI + logic prepared for all requested features.
   * - Persistencia en localStorage (tasks + session state)
   * - Temporizador que actualiza document.title y sigue siendo válido si la pestaña pierde foco
   * - Barra de progreso, pausa/reanudar, iniciar/terminar sesión
   * - Cálculo de duración total estimada basado en tareas (estimación en tramos)
   *
   * Notas: ajusta duraciones y texto si quieres; la UI está pensada para extenderla.
   */

// === Config (puedes exponer estos valores en UI si quieres) ===
const FOCUS_SEC = 25 * 60;   // 25 minutos
const SHORT_BREAK_SEC = 5 * 60; // 5 minutos
const LONG_BREAK_SEC = 10 * 60; // 10 minutos
const LONG_BREAK_EVERY = 4; // cada 4 tramos concentración -> descanso largo

let totalTime = 0;

// Sounds
const intervalEndSound = new Audio("sounds/interval-end.wav");
intervalEndSound.volume = 0.6;

// Storage keys
const KEY_TASKS = 'pomodoro.tasks.v1';
const KEY_SESSION = 'pomodoro.session.v1';

// DOM
const tasksListEl = document.getElementById('tasks-list');
const totalPomosEl = document.getElementById('total-pomos');
const totalDurationEl = document.getElementById('total-duration');
const displayTimerEl = document.getElementById('display-timer');
const displayModeEl = document.getElementById('display-mode');
const startBtn = document.getElementById('start-session');
const pauseResumeBtn = document.getElementById('pause-resume');
const endBtn = document.getElementById('end-session');
const completedCountEl = document.getElementById('completed-count');
const progressBarEl = document.getElementById('progress-bar');
// const progressRemainingEl = document.getElementById('progress-remaining');
const progressLabelEl = document.getElementById('progress-label');
const sessionStateEl = document.getElementById('session-state');
const sessionTotalDurationEl = document.getElementById('session-total-duration');
const sessionCompletedDisplayEl = document.getElementById('session-completed-display');
const currentTramoIndexEl = document.getElementById('current-tramo-index');
const sessionDayEl = document.getElementById('session-day');
const toggleLeftPanelBtn = document.getElementById('toggle-left-panel');

// Modal
const summaryModal = new bootstrap.Modal(document.getElementById('summaryModal'));

// State (in-memory, mirrored to storage)
let tasks = loadTasks();
let session = loadSession(); // may be null or object
let tickInterval = null;

// Drag & Drop
let draggedTask = null;

// Fullscreen
const fullscreenBtn = document.getElementById('fullscreen-button');
const fullscreenIcon = fullscreenBtn.querySelector('i');

fullscreenBtn.addEventListener('click', toggleFullscreen);

toggleLeftPanelBtn.addEventListener('click', toggleLeftPanel);

updateSessionDayLabel();


// BroadcastChannel to sync across tabs (optional, fallback to storage events)
let bc;
try { bc = new BroadcastChannel('pomodoro_channel_v1'); bc.onmessage = onBroadcast; } catch (e) { bc = null; }

// Initialize
renderTasks();
updateEstimates();
restoreUIFromSession();

// --- Drag & Drop ---
addEventListener("load", (event) => {
    tasksListEl.addEventListener('dragstart', e => {
        const task = e.target.closest('.task-row');
        if (!task) return;

        draggedTask = task;
        task.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
    });

    tasksListEl.addEventListener('dragend', e => {
        if (draggedTask) {
            draggedTask.classList.remove('dragging');
            draggedTask = null;
            saveTasksOrder(); // 👈 importante
        }
    });

    tasksListEl.addEventListener('dragover', e => {
        e.preventDefault();

        const afterElement = getDragAfterElement(tasksListEl, e.clientY);
        if (!draggedTask) return;

        if (afterElement == null) {
            tasksListEl.appendChild(draggedTask);
        } else {
            tasksListEl.insertBefore(draggedTask, afterElement);
        }
    });
    tasksListEl.addEventListener('dragstart', e => {
        if (e.target.closest('input, button')) {
            e.preventDefault();
            return;
        }
    });
});
function getDragAfterElement(container, y) {
    const elements = [...container.querySelectorAll('.task-row:not(.dragging)')];

    return elements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {
            return { offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}
function saveTasksOrder() {
    const orderedIds = [...document.querySelectorAll('.task-row')]
        .map(el => el.dataset.id);

    // aquí reordenas tu array de tareas interno
    tasks.sort((a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id));

    saveTasks(); // lo que ya uses para localStorage
}





// --- Task management ---
document.getElementById('add-task-form').addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('task-title').value.trim();
    const estimate = Math.max(1, parseInt(document.getElementById('task-estimate').value || '1', 10));
    if (!title) return;
    tasks.push({ id: cryptoRandomId(), title, estimate, done: false });
    saveTasks();
    renderTasks();
    updateEstimates();
    e.target.reset();
    document.getElementById('task-estimate').value = 1;
});

function renderTasks() {
    tasksListEl.innerHTML = '';
    if (tasks.length === 0) {
        tasksListEl.innerHTML = `<div class="text-muted small">No hay tareas. Añade una para empezar.</div>`;
        return;
    }
    tasks.forEach(t => {
        const li = document.createElement('div');
        li.className = 'task-row list-group-item d-flex justify-content-between align-items-center';
        li.setAttribute('data-id', t.id);
        li.setAttribute('draggable', 'true');
        if (t.done) li.classList.add('done');

        li.innerHTML = `
        <div class="d-flex w-75 align-items-center gap-3 user-select-none">
        <input type="checkbox" class="form-check-input mt-0 task-done" id="task-checkbox-${t.id}" data-id="${t.id}" ${t.done ? 'checked' : ''}>
        <div>
            <div class="fw-semibold"><label class="hover-pointer" for="task-checkbox-${t.id}">${escapeHtml(t.title)}</label></div>
            <div class="tiny text-muted"><label class="hover-pointer" for="task-checkbox-${t.id}">Estimación:</label> <strong>${t.estimate > 1 ? t.estimate + ' tramos' : '1 tramo'}</strong></div>
        </div>
        </div>
        <div class="d-flex gap-2 align-items-center">
        <input type="number" min="1" class="form-control form-control-sm task-est" data-id="${t.id}" value="${t.estimate}" style="width:84px;">
        <button class="btn btn-link btn-sm text-danger task-delete" data-id="${t.id}" title="Eliminar"><i class="bi bi-trash"></i></button>
        </div>
    `;
        tasksListEl.appendChild(li);
    });

    // events
    tasksListEl.querySelectorAll('.task-done').forEach(chk => {
        chk.addEventListener('change', (e) => {
            const id = e.target.dataset.id;
            const t = tasks.find(x => x.id === id);
            t.done = e.target.checked;
            saveTasks();
            renderTasks();
        });
    });
    tasksListEl.querySelectorAll('.task-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.closest('[data-id]').dataset.id;
            tasks = tasks.filter(x => x.id !== id);
            saveTasks();
            renderTasks();
            updateEstimates();
        });
    });
    tasksListEl.querySelectorAll('.task-est').forEach(input => {
        input.addEventListener('change', (e) => {
            const id = e.target.dataset.id;
            const val = Math.max(1, parseInt(e.target.value || '1', 10));
            const t = tasks.find(x => x.id === id);
            t.estimate = val;
            saveTasks();
            renderTasks();
            updateEstimates();
        });
    });
}

function updateEstimates() {
    const total = tasks.reduce((s, t) => s + (t.estimate || 0), 0);
    totalPomosEl.textContent = total;
    // compute estimated duration (approx): sum of focus + breaks between them (short or long)
    let secs = 0;
    for (let i = 0; i < total; i++) {
        secs += FOCUS_SEC;
        // add break after each focus except last
        if (i < total - 1) {
            // if (i+1) divisible by LONG_BREAK_EVERY -> long break
            if ((i + 1) % LONG_BREAK_EVERY === 0) secs += LONG_BREAK_SEC;
            else secs += SHORT_BREAK_SEC;
        }
    }
    totalDurationEl.textContent = formatMinutes(secs);
    // sessionTotalDurationEl.textContent = formatMinutesShort(secs);
    updateUIFromSession();

}

// --- Session control ---
startBtn.addEventListener('click', startSession);
pauseResumeBtn.addEventListener('click', togglePauseResume);
endBtn.addEventListener('click', endSession);

function startSession() {
    // build session model from tasks: queue of focus tramos equal to sum of estimates
    const totalTramos = tasks.reduce((s, t) => s + (t.estimate || 0), 0);

    // create a queue of "focus" tramos; we don't tie each focus to a specific task here, but you could.
    const now = Date.now();
    session = {
        startedAt: now,
        paused: false,
        pausedAt: null,
        mode: 'focus', // 'focus' | 'shortBreak' | 'longBreak'
        tramoIndex: 0, // cuantos tramos de concentración completados
        totalTramos: totalTramos,
        completedTramos: 0,
        // timer: we use endTimestamp for the current interval
        currentIntervalSeconds: FOCUS_SEC,
        endTimestamp: now + FOCUS_SEC * 1000,
        createdFromTasksSnapshot: tasks.map(t => ({ id: t.id, title: t.title, estimate: t.estimate, done: t.done })),
        history: [] // registro simple de tramos completados
    };

    saveSession();
    broadcast();
    startTick();
    updateUIFromSession();
}

function togglePauseResume() {
    if (!session) return;
    if (!session.paused) {
        // pause
        session.paused = true;
        session.pausedAt = Date.now();
        // compute remaining seconds
        session.remainingSeconds = Math.max(0, Math.round((session.endTimestamp - Date.now()) / 1000));
        saveSession();
        stopTick();
    } else {
        // resume
        session.paused = false;
        session.endTimestamp = Date.now() + (session.remainingSeconds * 1000);
        session.pausedAt = null;
        delete session.remainingSeconds;
        saveSession();
        startTick();
    }
    broadcast();
    updateUIFromSession();
}

function endSession() {
    if (!session) return;

    const now = Date.now();
    const elapsedMs = now - session.startedAt;

    let extraMinutes = 0;

    // Si se termina durante un focus, calcular minutos parciales
    if (session.mode === 'focus') {
        const focusDurationMs = FOCUS_SEC * 1000;
        const focusEndPlanned = session.endTimestamp;
        const focusStart = focusEndPlanned - focusDurationMs;

        const spentMs = Math.max(0, now - focusStart);
        const spentMinutes = Math.floor(spentMs / 60000);

        if (spentMinutes >= 5) {
            extraMinutes = spentMinutes;
        }
    }

    openSummaryModal(elapsedMs, session.completedTramos, session, extraMinutes);

    // limpiar sesión
    session = null;
    localStorage.removeItem(KEY_SESSION);

    // 🧹 limpiar tareas y resetear UI
    resetAfterSession();

    broadcast();
    stopTick();
    updateUIFromSession();
}

function resetAfterSession() {
    // borrar tareas
    tasks.length = 0;
    saveTasks();
    renderTasks();

    // reset visual del temporizador
    document.getElementById('display-timer').textContent = '25:00';
    document.getElementById('display-mode').textContent = 'Concentración';
    document.getElementById('progress-bar').style.width = '0%';

    document.getElementById('completed-count').textContent = '0';
    document.getElementById('session-total-duration').textContent = '0m';
    document.getElementById('current-tramo-index').textContent = '—';
    document.getElementById('session-total-duration').textContent = '0m';
}



function completeCurrentInterval() {
    if (!session) return;

    // 🔔 Play sound at the end of the interval
    intervalEndSound.currentTime = 0;
    intervalEndSound.play().catch(() => {
        // Ignorar errores si el navegador bloquea autoplay
    });

    const now = Date.now();
    // record
    const rec = { mode: session.mode, at: now, tramoIndex: session.tramoIndex + 1 };
    session.history.push(rec);

    if (session.mode === 'focus') {
        session.completedTramos += 1;
        session.tramoIndex += 1;

        // ===== PHASE 6: Emit pomodoro complete event =====
        // Esta sesión de focus se ha completado
        // El evento será capturado por el bridge listener en app.js
        window.dispatchEvent(new CustomEvent('pomodoro-session-complete'))
        console.log('📢 Emitted pomodoro-session-complete event')

        // schedule break
        if (session.completedTramos % LONG_BREAK_EVERY === 0) {
            session.mode = 'longBreak';
            session.currentIntervalSeconds = LONG_BREAK_SEC;
        } else {
            session.mode = 'shortBreak';
            session.currentIntervalSeconds = SHORT_BREAK_SEC;
        }

    } else {
        // finished a break -> next focus
        session.mode = 'focus';
        session.currentIntervalSeconds = FOCUS_SEC;
    }

    // set next endTimestamp
    session.endTimestamp = Date.now() + session.currentIntervalSeconds * 1000;
    saveSession();
    broadcast();
    updateUIFromSession();
}

// --- Timer tick ---
function startTick() {
    stopTick();
    tick(); // immediate update
    tickInterval = setInterval(tick, 250); // updates UI & document.title
    pauseResumeBtn.disabled = false;
    endBtn.disabled = false;
    startBtn.disabled = true;
}
function stopTick() {
    if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
    pauseResumeBtn.disabled = true;
    endBtn.disabled = true;
    startBtn.disabled = false;
}

function tick() {
    if (!session) {
        // restore idle UI
        displayTimerEl.textContent = secsToMMSS(FOCUS_SEC);
        displayModeEl.textContent = 'Listo';
        document.title = 'Pomodoro · Listo';
        updateUIFromSession();
        return;
    }
    if (session.paused) {
        displayModeEl.textContent = 'Pausado';
        // show remainingSeconds
        const rem = session.remainingSeconds ?? Math.max(0, Math.round((session.endTimestamp - Date.now()) / 1000));
        displayTimerEl.textContent = secsToMMSS(rem);
        document.title = `Pausado · ${displayTimerEl.textContent}`;
        progressBarEl.style.width = `${Math.round(((session.currentIntervalSeconds - rem) / session.currentIntervalSeconds) * 100)}%`;
        // progressRemainingEl.textContent = displayTimerEl.textContent;
        return;
    }

    // compute remaining using endTimestamp (robust to tab switching)
    const remainingMs = session.endTimestamp - Date.now();
    let remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
    displayTimerEl.textContent = secsToMMSS(remainingSec);
    displayModeEl.textContent = session.mode === 'focus' ? 'Concentración' : (session.mode === 'shortBreak' ? 'Descanso corto' : 'Descanso largo');
    // update progress
    const doneSec = session.currentIntervalSeconds - remainingSec;
    const pct = Math.max(0, Math.min(100, Math.round((doneSec / session.currentIntervalSeconds) * 100)));
    progressBarEl.style.width = pct + '%';
    // progressRemainingEl.textContent = displayTimerEl.textContent;
    // update title
    document.title = `${displayTimerEl.textContent} · ${displayModeEl.textContent}`;
    let elapsedMs = Date.now() - session.startedAt;
    sessionTotalDurationEl.textContent = msToFancyTime(elapsedMs);

    // if finished
    if (remainingSec <= 0) {
        // small delay to ensure tick shows 00:00 briefly
        completeCurrentInterval();
    }
}

// --- UI helpers ---
function updateUIFromSession() {
    if (!session) {
        sessionStateEl.textContent = 'Inactiva';
        sessionStateEl.className = 'meta-pill';
        pauseResumeBtn.disabled = true;
        endBtn.disabled = true;
        startBtn.disabled = false;
        completedCountEl.textContent = '0';
        // sessionCompletedDisplayEl.textContent = '0';
        currentTramoIndexEl.textContent = '—';
        progressBarEl.style.width = '0%';
        // progressRemainingEl.textContent = secsToMMSS(FOCUS_SEC);
        return;
    }
    sessionStateEl.textContent = 'En curso';
    sessionStateEl.className = 'meta-pill';
    completedCountEl.textContent = String(session.completedTramos || 0);
    // sessionCompletedDisplayEl.textContent = String(session.completedTramos || 0);
    currentTramoIndexEl.textContent = `${Math.min(session.tramoIndex + 1, session.totalTramos)} / ${session.totalTramos}`;
    startBtn.disabled = true;
    endBtn.disabled = false;
    pauseResumeBtn.disabled = false;
    pauseResumeBtn.innerHTML = session.paused ? '<i class="bi bi-play-fill me-2"></i> Reanudar' : '<i class="bi bi-pause-fill me-2"></i> Pausar';
    // display current mode & remaining handled in tick()
}

function restoreUIFromSession() {
    if (!session) {
        updateUIFromSession();
        return;
    }
    // If session exists and not paused, we must ensure endTimestamp is still valid (in case of reload)
    if (!session.paused && session.endTimestamp && Date.now() > session.endTimestamp) {
        // finish the interval immediately
        completeCurrentInterval();
    }
    if (!tickInterval && session && !session.paused) startTick();
    updateUIFromSession();
    tick();
}

function updateSessionDayLabel() {
    const baseDate = new Date().toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'numeric',
        year: '2-digit'
    });

    const bridge = window.__academicBridge || {};
    if (!bridge.activePlannedId) {
        sessionDayEl.textContent = `Sesión ${baseDate}`;
        return;
    }

    const activeDate = bridge.activePlannedDate
        ? new Date(`${bridge.activePlannedDate}T00:00:00`).toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'numeric',
            year: '2-digit'
        })
        : baseDate;

    const activeTopic = escapeHtml(bridge.activeTopicName || 'Tema');
    const activeSubject = escapeHtml(bridge.activeSubjectName || 'Asignatura');

    sessionDayEl.innerHTML = `
      <div>Sesión ${activeDate}</div>
      <div class="tiny text-success">Activa: ${activeSubject} › ${activeTopic}</div>
    `;
}

// --- Persistence ---
function loadTasks() {
    try {
        const raw = localStorage.getItem(KEY_TASKS);
        return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
}
function saveTasks() {
    localStorage.setItem(KEY_TASKS, JSON.stringify(tasks));
    broadcast();
}
function loadSession() {
    try {
        const raw = localStorage.getItem(KEY_SESSION);
        return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
}
function saveSession() {
    localStorage.setItem(KEY_SESSION, JSON.stringify(session));
    broadcast();
}

// Broadcast helper
function broadcast() {
    if (bc) try { bc.postMessage({ type: 'sync' }); } catch (e) { }
}
function onBroadcast(ev) {
    // When other tab changes storage, reload state
    const s = loadSession();
    if (!s && session) {
        // session was cleared elsewhere
        session = null;
        stopTick();
        updateUIFromSession();
        renderTasks(); // in case tasks changed
        updateEstimates();
        return;
    }
    tasks = loadTasks();
    renderTasks();
    updateEstimates();
    session = s;
    restoreUIFromSession();
}

// listen storage events (fallback)
window.addEventListener('storage', (e) => {
    if (e.key === KEY_TASKS || e.key === KEY_SESSION) {
        tasks = loadTasks();
        renderTasks();
        updateEstimates();
        session = loadSession();
        restoreUIFromSession();
    }
});

// page visibility: when shown, force tick to sync
document.addEventListener('visibilitychange', () => {
    // tick will compute based on endTimestamp so it's fine; force an immediate tick
    tick();
});

// --- Summary modal & end flow ---
function openSummaryModal(elapsedMs, completedPomos, sessionObj, extraMinutes = 0) {
    document.getElementById('summary-duration').textContent = msToFancyTime(elapsedMs);

    // Texto de pomodoros + minutos extra
    const pomosText =
        extraMinutes >= 5
            ? `${completedPomos} pomodoros + ${extraMinutes} min`
            : `${completedPomos}`;

    document.getElementById('summary-pomos').textContent = pomosText;

    const ul = document.getElementById('summary-tasks');
    ul.innerHTML = '';

    const snapshot = sessionObj?.createdFromTasksSnapshot ?? tasks;
    const completedTasks = snapshot.filter(t => t.done);

    if (completedTasks.length === 0) {
        const li = document.createElement('li');
        li.className = 'list-group-item text-muted';
        li.textContent = 'No se completó ninguna tarea';
        ul.appendChild(li);
    } else {
        completedTasks.forEach(t => {
            const li = document.createElement('li');
            li.className = 'list-group-item';
            li.textContent = `${t.title} — estimados: ${t.estimate} tramos`;
            ul.appendChild(li);
        });
    }

    summaryModal.show();
}


// --- Utilities ---
function secsToMMSS(s) {
    s = Math.max(0, Math.floor(s));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
function msToFancyTime(ms) {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const parts = [];
    if (h) parts.push(`${h}h`);
    if (m) parts.push(`${m}m`);
    if (!h && !m) parts.push(`${secs}s`);
    return parts.join(' ');
}
function formatMinutes(totalSecs) {
    const mins = Math.round(totalSecs / 60);
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
}
function formatMinutesShort(totalSecs) {
    const mins = Math.round(totalSecs / 60);
    return `${mins}m`;
}
function escapeHtml(s) { return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); }
function cryptoRandomId() { return 'id-' + Math.random().toString(36).slice(2, 9); }

// keyboard: space toggle pause if session running
window.addEventListener('keydown', e => {
    const tag = document.activeElement.tagName;

    // 🚫 Si el usuario está escribiendo, no ejecutar atajos
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable) {
        return;
    }

    if (e.code === 'Space' && session) {
        e.preventDefault();
        togglePauseResume();
    }
});


// initial document title
document.title = 'Pomodoro · Listo';

// init
restoreUIFromSession();


// === Background image handling (vanilla JS) ===
const bgButton = document.getElementById("background-button");
const bgInput = document.getElementById("background-input");

// Abrir selector de archivos
bgButton.addEventListener("click", () => {
    bgInput.click();
});

// Seleccionar imagen
bgInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        const bgValue = `url(${reader.result})`;
        applyBackground(bgValue);
        localStorage.setItem("customBackground", bgValue);
    };
    reader.readAsDataURL(file);
});

// Aplicar fondo
function applyBackground(bgValue) {
    document.body.style.backgroundImage = bgValue;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundAttachment = "fixed";
    document.body.classList.add("has-custom-bg");
}

// Cargar fondo guardado
const savedBg = localStorage.getItem("customBackground");
if (savedBg) {
    applyBackground(savedBg);
}

// Pantalla completa
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        // Animate fullscreen
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}

// Actualizar icono según estado
document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        fullscreenIcon.classList.remove('bi-arrows-fullscreen');
        fullscreenIcon.classList.add('bi-fullscreen-exit');
        fullscreenBtn.title = 'Salir de pantalla completa';
    } else {
        fullscreenIcon.classList.remove('bi-fullscreen-exit');
        fullscreenIcon.classList.add('bi-arrows-fullscreen');
        fullscreenBtn.title = 'Pantalla completa';
    }
});

// Toggle left panel
function toggleLeftPanel() {
    const leftPanel = document.querySelector('.left-panel');
    const icon = toggleLeftPanelBtn.querySelector('i');
    leftPanel.classList.toggle('collapsed');
    if (leftPanel.classList.contains('collapsed')) {
        icon.classList.remove('bi-chevron-left');
        icon.classList.add('bi-chevron-right');
        toggleLeftPanelBtn.title = 'Mostrar panel izquierdo';
    } else {
        icon.classList.remove('bi-chevron-right');
        icon.classList.add('bi-chevron-left');
        toggleLeftPanelBtn.title = 'Ocultar panel izquierdo';
    }
}

// ===== PHASE 1: Auth Integration =====
// Importar y inicializar autenticación (Supabase)

(async () => {
  try {
    // 1. Cargar Supabase client
    const { initSupabase, getCurrentSession } = await import('./src/auth/supabase-client.js');
    const { AuthModal } = await import('./src/auth/auth-modal.js');
    
    // 2. Intentar inicializar Supabase
    const supabase = await initSupabase();
    if (!supabase) {
      console.log('⏸️ Phase 1: Supabase no disponible. Aplicación en modo local.');
      return;
    }
    
    // 3. Crear modal de autenticación
    const authModal = new AuthModal();
    authModal.create();
    
    // 4. Verificar sesión actual
    const { data: { session } } = await getCurrentSession();
    
    if (session) {
      console.log('✅ Sesión activa:', session.user.email);
      // Usuario ya autenticado
      window.dispatchEvent(new CustomEvent('auth-ready', { detail: { user: session.user } }));
    } else {
      console.log('⚠️ Sin sesión. Modo local activado.');
      // Mostrar modal
      authModal.open();
    }
    
    // 5. Escuchar cambios de auth
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        console.log('✅ Usuario logueado:', session.user.email);
        authModal.close();
        window.dispatchEvent(new CustomEvent('auth-success', { detail: { user: session.user } }));
      } else if (event === 'SIGNED_OUT') {
        console.log('🚪 Usuario deslogueado');
        authModal.open();
        window.dispatchEvent(new CustomEvent('auth-logout'));
      }
    });
    
    // 6. Guardar referencia global para Phase 2+
    window.__supabase = supabase;
    window.__authModal = authModal;
    console.log('✅ Phase 1 completada: Auth + Modal listos');
  } catch (error) {
    console.error('❌ Error en Phase 1 de inicialización:', error);
    console.log('⏸️ Continuando con la aplicación en modo local.');
    // La aplicación continúa normalmente sin Supabase
  }
})();

// ===== PHASE 3: Academic UI Mount =====
// Montar el panel de asignaturas en #academic-panel-root

(async () => {
  // Esperar a que el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAcademicPanel);
  } else {
    initAcademicPanel();
  }

  async function initAcademicPanel() {
    // Importar el módulo de UI
    const { mountAcademicPanel } = await import('./src/academic/academic-ui.js');

    // Obtener contenedor
    const container = document.getElementById('academic-panel-root');
    if (!container) {
      console.warn('⚠️ academic-panel-root no encontrado en DOM');
      return;
    }

    // Montar panel
    try {
      mountAcademicPanel(container);
      console.log('✅ Phase 3 completada: Academic UI Panel montado');
    } catch (err) {
      console.error('❌ Error mounting academic panel:', err);
    }
  }
})();

// ===== PHASE 4: Planner Mount =====
// Montar el planificador semanal en #planner-root

(async () => {
  // Esperar a que el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPlanner);
  } else {
    initPlanner();
  }

  async function initPlanner() {
    // Importar el módulo de UI
    const { mountPlanner } = await import('./src/academic/academic-ui.js');

    // Obtener contenedor
    const container = document.getElementById('planner-root');
    if (!container) {
      console.warn('⚠️ planner-root no encontrado en DOM');
      return;
    }

    // Montar planificador
    try {
      mountPlanner(container);
      console.log('✅ Phase 4 completada: Planner Panel montado');
    } catch (err) {
      console.error('❌ Error mounting planner panel:', err);
    }
  }
})();

// ===== PHASE 6: Pomodoro Bridge =====
// Conexión entre timer y academic module
// Registra sesiones completadas en Supabase y actualiza cobertura

window.__academicBridge = {
  activeTopicId: null,
    activePlannedId: null,
    activePlannedDate: null,
    activeTopicName: null,
    activeSubjectName: null
}

/**
 * Setear la sesión académica activa antes de iniciar el timer
 * Llamar esto desde academic-ui.js cuando el usuario selecciona un tema
 * @param {Object} config - { topicId, plannedId }
 */
window.setAcademicSession = function({ topicId, plannedId = null, plannedDate = null, topicName = null, subjectName = null }) {
  window.__academicBridge.activeTopicId = topicId
  window.__academicBridge.activePlannedId = plannedId
    window.__academicBridge.activePlannedDate = plannedDate
    window.__academicBridge.activeTopicName = topicName
    window.__academicBridge.activeSubjectName = subjectName
    updateSessionDayLabel()
    console.log('🎯 Academic session set:', { topicId, plannedId, plannedDate, topicName, subjectName })
}

/**
 * Limpiar sesión académica
 */
window.clearAcademicSession = function() {
  window.__academicBridge.activeTopicId = null
  window.__academicBridge.activePlannedId = null
    window.__academicBridge.activePlannedDate = null
    window.__academicBridge.activeTopicName = null
    window.__academicBridge.activeSubjectName = null
    updateSessionDayLabel()
  console.log('🧹 Academic session cleared')
}

/**
 * Escuchar cuando se completa un pomodoro (focus session)
 * Este evento es emitido desde completeCurrentInterval()
 */
window.addEventListener('pomodoro-session-complete', async () => {
  const { activeTopicId, activePlannedId } = window.__academicBridge
  
  // Si no hay tema activo, no registrar nada
  if (!activeTopicId) {
    console.log('ℹ️ No academic session active, skipping logging')
    return
  }

  console.log('📝 Logging pomodoro session:', { activeTopicId, activePlannedId })

  try {
    // Importar funciones de API académica
    const { logSession, completePlannedSession } = await import('./src/academic/academic-api.js')

    // 1. Registrar la sesión completada en session_logs
    const { data: logData, error: logError } = await logSession(activeTopicId, activePlannedId)
    if (logError) {
      console.error('❌ Error logging session:', logError)
    } else {
      console.log('✅ Session logged:', logData)
    }

    // 2. Si había una sesión planificada, marcarla como completada
    if (activePlannedId) {
      const { data: psData, error: psError } = await completePlannedSession(activePlannedId)
      if (psError) {
        console.error('❌ Error completing planned session:', psError)
      } else {
        console.log('✅ Planned session marked complete:', psData)
      }
    }

    // 3. Emitir evento para que academic-ui se refresque
    window.dispatchEvent(new CustomEvent('academic-refresh'))
    console.log('🔄 Dispatched academic-refresh event')

    // 4. Limpiar la sesión activa para el próximo pomodoro
    window.clearAcademicSession()

  } catch (err) {
    console.error('❌ Unexpected error in pomodoro-session-complete handler:', err)
  }
})

console.log('✅ Phase 6 completada: Pomodoro Bridge inicializado');
