const sound = new Audio(`${import.meta.env.BASE_URL}sounds/interval-end.wav`);
sound.volume = 0.6;

export function playIntervalEnd(): void {
  sound.currentTime = 0;
  // El navegador puede bloquear el audio si aún no hubo interacción.
  sound.play()?.catch(() => {});
}

export function notify(body: string): void {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    new Notification('Pomodoro', { body, tag: 'pomodoro', icon: `${import.meta.env.BASE_URL}icon.png` });
  } catch {
    // Android exige un service worker; se queda con el sonido.
  }
}
