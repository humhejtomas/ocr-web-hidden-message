// Čtení textu z fotky (Tesseract.js, čeština) a práce s obrázky.
// Používá hra (js/app.js) i admin (js/admin.js). Tesseract se načítá
// skriptem v HTML stránky (globální proměnná Tesseract).

const MAX_IMAGE_SIDE = 2400;   // větší fotky se zmenší (rychlejší OCR)

let workerPromise = null;
let onProgress = () => {};

/** Nastaví funkci, které Tesseract hlásí průběh ({status, progress}). */
export function setOcrProgress(fn) {
  onProgress = fn || (() => {});
}

function getWorker() {
  if (!workerPromise) {
    if (!window.Tesseract) {
      return Promise.reject(new Error('Knihovnu pro čtení textu se nepodařilo načíst. Jste online?'));
    }
    workerPromise = Tesseract.createWorker('ces', 1, {
      logger: m => onProgress(m),
    }).catch(err => {
      workerPromise = null;
      throw err;
    });
  }
  return workerPromise;
}

/**
 * Uvolní čtečku textu z paměti. Volat po každém čtení a před focením:
 * čtečka zabírá hodně paměti a telefon by jinak mohl prohlížeč na pozadí ukončit.
 */
export async function releaseWorker() {
  const p = workerPromise;
  workerPromise = null;
  if (p) {
    try { await (await p).terminate(); } catch { /* nevadí */ }
  }
}

/** Posbírá slova z výsledku Tesseractu (podporuje starší i novější formát). */
function collectWords(data) {
  if (data.words && data.words.length) return data.words;
  const out = [];
  for (const b of data.blocks || [])
    for (const p of b.paragraphs || [])
      for (const l of p.lines || [])
        for (const w of l.words || []) out.push(w);
  return out;
}

/** Přečte text z plátna. Vrací { words, text }. */
export async function recognize(canvas) {
  const worker = await getWorker();
  const { data } = await worker.recognize(canvas, {}, { blocks: true });
  return { words: collectWords(data), text: data.text || '' };
}

/** Načte obrázek ze souboru (File/Blob). */
export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Obrázek se nepodařilo načíst.')); };
    img.src = url;
  });
}

/** Nakreslí obrázek nebo snímek z videa do plátna, příliš velký zmenší. */
export function drawToCanvas(source, width, height, canvas, maxSide = MAX_IMAGE_SIDE) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
}
