import { ChevronDown, Music } from 'lucide-react';
import { useState } from 'react';

const SRC = 'https://open.spotify.com/embed/playlist/4dwSMddfWChCXuBYPtkiYe?utm_source=generator&theme=0';

/** El iframe se monta al abrir por primera vez y ya no se desmonta: plegar no corta la música. */
export function Spotify() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  return (
    <div className="spotify" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {mounted && (
        <div id="spotify-player" className={`spotify-player${open ? ' is-open' : ''}`}>
          <iframe
            title="Reproductor de Spotify"
            src={SRC}
            height={152}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
      )}
      <button
        type="button"
        className="spotify-toggle"
        aria-expanded={open}
        aria-controls="spotify-player"
        aria-label={open ? 'Ocultar música' : 'Mostrar música'}
        title={open ? 'Ocultar música' : 'Música'}
        onClick={() => {
          setMounted(true);
          setOpen(!open);
        }}
      >
        <span key={String(open)} className="swap-icon">
          {open ? <ChevronDown /> : <Music />}
        </span>
      </button>
    </div>
  );
}
