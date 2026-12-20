import { AnimatePresence, motion } from 'motion/react';

/** Dígitos que ruedan al cambiar (idea de `Counter` de React Bits, reescrita con AnimatePresence). */
export function Counter({ value }: { value: string }) {
  return (
    <span className="counter" aria-hidden="true">
      {[...value].map((char, i) => (
        <span key={value.length - i} className={char === ':' ? 'counter-sep' : 'counter-digit'}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={char}
              initial={{ y: '60%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-60%', opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
