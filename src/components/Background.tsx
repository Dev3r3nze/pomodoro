import { ImageOff, ImagePlus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { loadBackground, removeBackground, saveBackground } from '../lib/background';
import { useSetting } from '../lib/store';

export function useBackground() {
  const [url, setUrl] = useState<string | null>(null);
  const [version, setVersion] = useSetting('background', 0);

  useEffect(() => {
    let cancelled = false;
    let created: string | null = null;
    void loadBackground().then((next) => {
      created = next;
      if (!cancelled) setUrl(next);
    });
    return () => {
      cancelled = true;
      if (created?.startsWith('blob:')) URL.revokeObjectURL(created);
    };
  }, [version]);

  return {
    url,
    change: async (file: File) => {
      try {
        await saveBackground(file);
        setVersion(version + 1);
      } catch {
        alert('No se pudo guardar esa imagen como fondo. Prueba con un JPG, PNG o WebP.');
      }
    },
    remove: async () => {
      await removeBackground();
      setVersion(version + 1);
    },
  };
}

export function BackgroundButtons({ background }: { background: ReturnType<typeof useBackground> }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className="icon-btn" title="Cambiar fondo" aria-label="Cambiar fondo" onClick={() => input.current?.click()}>
        <ImagePlus />
      </button>
      {background.url && (
        <button type="button" className="icon-btn" title="Quitar fondo" aria-label="Quitar fondo" onClick={() => void background.remove()}>
          <ImageOff />
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void background.change(file);
        }}
      />
    </>
  );
}
