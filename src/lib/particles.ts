interface BurstOptions {
  count?: number;
  /** Distancia máxima en px. */
  spread?: number;
  colors?: string[];
}

const COLORS = ['#7c5cff', '#ad99ff', '#35c7de', '#e6eef6'];

/** Estallido breve desde el centro de `origin`. No hace nada con movimiento reducido o la pestaña oculta. */
export function burst(origin: Element, { count = 14, spread = 44, colors = COLORS }: BurstOptions = {}): void {
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = origin.getBoundingClientRect();
  // Un <dialog> modal vive en la capa superior: las partículas tienen que ir dentro.
  const host = origin.closest('dialog') ?? document.body;

  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const distance = spread * (0.5 + Math.random() * 0.5);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    dot.className = i % 3 ? 'particle' : 'particle particle-dash';
    dot.style.left = `${box.left + box.width / 2}px`;
    dot.style.top = `${box.top + box.height / 2}px`;
    dot.style.background = colors[i % colors.length]!;
    host.append(dot);
    dot
      .animate(
        [
          { transform: `translate(-50%, -50%) rotate(${angle}rad) scale(1)`, opacity: 1 },
          { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${angle}rad) scale(1)`, opacity: 1, offset: 0.6 },
          { transform: `translate(calc(-50% + ${x * 1.1}px), calc(-50% + ${y * 1.1 + spread * 0.15}px)) rotate(${angle}rad) scale(0)`, opacity: 0 },
        ],
        { duration: 500 + Math.random() * 250 + spread, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      )
      .finished.finally(() => dot.remove());
  }
}
