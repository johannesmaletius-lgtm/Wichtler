// Grundwerkzeuge für Pixel-Art: Leinwände, Rechtecke, Raster, Umrisse.

export const W = 320;        // Breite der Spielwelt in Pixeln
export const H = 180;        // Höhe der Spielwelt
export const BAR = 22;       // Höhe der Inventarleiste unter der Welt
export const UMRISS = '#1b1216';

export function leinwand(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  return { c, x };
}

export function R(x, farbe, X, Y, w, h) {
  x.fillStyle = farbe;
  x.fillRect(Math.round(X), Math.round(Y), Math.round(w), Math.round(h));
}

export function P(x, farbe, X, Y) {
  x.fillStyle = farbe;
  x.fillRect(Math.round(X), Math.round(Y), 1, 1);
}

// Schachbrett-Raster: jeder zweite Pixel in farbe.
export function raster(x, farbe, X, Y, w, h, phase = 0) {
  x.fillStyle = farbe;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      if (((i + j + phase) & 1) === 0) x.fillRect(X + i, Y + j, 1, 1);
    }
  }
}

// Lockeres Raster: nur jeder vierte Pixel.
export function raster4(x, farbe, X, Y, w, h, phase = 0) {
  x.fillStyle = farbe;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      if ((i + phase) % 2 === 0 && (j + (i >> 1) + phase) % 2 === 0) x.fillRect(X + i, Y + j, 1, 1);
    }
  }
}

export function linie(x, farbe, x0, y0, x1, y1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  x.fillStyle = farbe;
  for (;;) {
    x.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

export function kreis(x, farbe, cx, cy, r) {
  x.fillStyle = farbe;
  for (let j = -r; j <= r; j++) {
    const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.8));
    x.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2 + 1, 1);
  }
}

export function ellipse(x, farbe, cx, cy, rx, ry) {
  x.fillStyle = farbe;
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 0.5))));
    x.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2 + 1, 1);
  }
}

// Deterministischer Zufall, damit Hintergründe bei jedem Laden gleich aussehen.
export function zufall(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Zieht einen 1-Pixel-Umriss um alles, was nicht durchsichtig ist.
export function umriss(c, farbe = UMRISS) {
  const x = c.getContext('2d');
  const { width: w, height: h } = c;
  const d = x.getImageData(0, 0, w, h);
  const a = d.data;
  const out = new Uint8ClampedArray(a);
  const [r, g, b] = rgb(farbe);
  const voll = (i, j) => i >= 0 && j >= 0 && i < w && j < h && a[(j * w + i) * 4 + 3] > 0;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      if (a[k + 3] > 0) continue;
      if (voll(i - 1, j) || voll(i + 1, j) || voll(i, j - 1) || voll(i, j + 1)) {
        out[k] = r; out[k + 1] = g; out[k + 2] = b; out[k + 3] = 255;
      }
    }
  }
  x.putImageData(new ImageData(out, w, h), 0, 0);
  return c;
}

// Spiegelt eine Leinwand waagerecht (für Figuren, die nach links schauen).
export function gespiegelt(c) {
  const { c: n, x } = leinwand(c.width, c.height);
  x.translate(c.width, 0);
  x.scale(-1, 1);
  x.drawImage(c, 0, 0);
  return n;
}
