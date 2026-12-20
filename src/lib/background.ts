const LEGACY_KEY = 'customBackground';
const MAX_SIDE = 2560;

function request<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('pomodoro', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('kv', mode);
      const req = run(tx.objectStore('kv'));
      tx.oncomplete = () => {
        db.close();
        resolve(req.result);
      };
      tx.onerror = tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}

async function compress(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo procesar la imagen'))), 'image/webp', 0.82),
  );
}

export async function saveBackground(file: Blob): Promise<void> {
  const blob = await compress(file);
  await request('readwrite', (s) => s.put(blob, 'background'));
  localStorage.removeItem(LEGACY_KEY);
}

export async function removeBackground(): Promise<void> {
  await request('readwrite', (s) => s.delete('background'));
  localStorage.removeItem(LEGACY_KEY);
}

/** Devuelve el fondo como URL; migra el dataURL antiguo y solo lo borra si ya está en IndexedDB. */
export async function loadBackground(): Promise<string | null> {
  const legacy = localStorage.getItem(LEGACY_KEY);
  try {
    let blob = await request<Blob | undefined>('readonly', (s) => s.get('background'));
    if (!blob && legacy) {
      const dataUrl = legacy.replace(/^url\(["']?|["']?\)$/g, '');
      await saveBackground(await (await fetch(dataUrl)).blob());
      blob = await request<Blob | undefined>('readonly', (s) => s.get('background'));
    }
    return blob ? URL.createObjectURL(blob) : null;
  } catch {
    return legacy ? legacy.replace(/^url\(["']?|["']?\)$/g, '') : null;
  }
}
