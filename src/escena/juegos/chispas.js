import { app } from '../../app.js';
import { lim } from '../../comun.js';
import { NG, chispas, eG, m4, pG, q0, salpica } from '../entrada.js';
import { colT } from './fisica.js';

// ── Chispas de pintura, de cualquier color
let sig = 0;
export const estallar = (p, color, n, f) => {
  salpica.visible = true;
  for (let i = 0; i < n; i++) {
    const k = sig++ % NG,
      a = Math.random() * 6.283,
      h = Math.random();
    chispas[k] = {
      x: p.x,
      y: p.y + 0.02,
      z: p.z,
      vx: Math.cos(a) * f * h,
      vz: Math.sin(a) * f * h * 0.8,
      vy: f * (0.35 + Math.random() * 0.85),
      r: 0.035 + Math.random() ** 2 * 0.13,
      n: 0
    };
    salpica.setColorAt(k, colT.set(Array.isArray(color) ? color[i % color.length] : color));
  }
  salpica.instanceColor.needsUpdate = true;
};
export const moverChispas = dt => {
  let vivo = false;
  for (let i = 0; i < NG; i++) {
    const c = chispas[i];
    if (!c) {
      m4.makeScale(0, 0, 0);
      salpica.setMatrixAt(i, m4);
      continue;
    }
    vivo = true;
    if (!c.n) {
      c.vy -= 24 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z += c.vz * dt;
      if (c.y <= 0.02 && c.vy < 0 && Math.abs(c.x) < 10 && Math.abs(c.z) < 4) {
        c.y = 0.02;
        c.vx = c.vy = c.vz = 0;
        c.n = 0.001;
      }
    } else c.n += dt;
    const v = Math.hypot(c.vx, c.vy, c.vz) * 0.035,
      s = c.r * (1 - lim((c.n - 0.5) / 0.7));
    pG.set(c.x, c.y, c.z);
    eG.set(c.n ? s * 1.5 : s, c.n ? s * 0.25 : s * (1 + v), c.n ? s * 1.5 : s);
    m4.compose(pG, q0, eG);
    salpica.setMatrixAt(i, m4);
    if (s <= 0.001 || c.y < -9) chispas[i] = null;
  }
  salpica.instanceMatrix.needsUpdate = true;
  if (!vivo) salpica.visible = false;
  return vivo;
};

// lo que usan módulos anteriores a este
Object.assign(app, { estallar });
