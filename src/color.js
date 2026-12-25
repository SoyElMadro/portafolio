import { app } from './app.js';
import { lim } from './comun.js';

// ─── Color: todo lo demás sale de un solo RGB ───
export const aHex = c =>
  '#' +
  c
    .map(v =>
      Math.round(lim(v, 0, 255))
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
export const deHex = h => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h.trim());
  return m && [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
};
export const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const lumin = c =>
  c
    .map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
export const aHsl = ([r, g, b]) => {
  r /= 255;
  g /= 255;
  b /= 255;
  const x = Math.max(r, g, b),
    n = Math.min(r, g, b),
    d = x - n,
    l = (x + n) / 2;
  const h = !d ? 0 : x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
};
export const deHsl = (h, s, l) => {
  const f = n => {
    const k = (n + h / 30) % 12;
    return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return aHex([f(0), f(8), f(4)]);
};
app.base = [65, 32, 124];
try {
  app.base = deHex(localStorage.getItem('color') || '') || app.base;
} catch {}

// ─── Pantallas: cada una es un canvas 2D que después se usa como textura ───
