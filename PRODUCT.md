# Pomodoro

## Qué es
Temporizador Pomodoro web (25-5-15, descanso largo cada 4) con tareas estimadas en tramos, calendario de sesiones y resumen al terminar. Sin cuentas ni backend: todo vive en el navegador.

## Usuario y contexto
Quien estudia o trabaja solo, con la pestaña abierta durante horas, a menudo de fondo o a pantalla completa. Mira el timer de reojo; interactúa poco y rápido. Se usa sobre todo en una **pantalla vertical**: es el tamaño de referencia.

## Modo
Operate: el timer y la tarea activa mandan; la interfaz desaparece.

## Identidad (se conserva)
Minimalista oscuro: fondo `#0b0f14`, acento morado `#7c5cff`, fondo de imagen personalizable. Refinamiento, no cambio de mundo visual.

## Principios
- Todo lo esencial visible sin scroll en escritorio.
- Timer y tareas en una única tarjeta, centrada en la pantalla. La imagen de fondo no se oscurece: solo lo hace esa tarjeta.
- En vertical, el planificador sube desde abajo; en horizontal, se abre a la izquierda.
- En el planificador manda el día elegido: atrasadas, pendientes, hechas y, al final, sesiones y ajustes.
- Cada acción tiene respuesta animada (crear, completar, mover, cambiar de tramo, abrir y cerrar). Las partículas se reservan para lo terminado: una tarea o un tramo. Se respeta `prefers-reduced-motion`.
- Teclado, foco visible, contraste AA, usable a 375 px.

## Fuera de alcance
Asignaturas, exámenes, cuentas, tareas recurrentes, backend.
