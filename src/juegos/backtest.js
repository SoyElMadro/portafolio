import { $ } from '../comun.js';

// ── Backtest: pullback a la EMA 21 con tendencia de EMA 55, stop 1,5 ATR, mitad en 1,5R y el resto sigue la EMA 21
export const velas = [];
let precio = 100,
  deriva = 0;
export const nuevaVela = () => {
  if (Math.random() < 0.03) deriva = (Math.random() - 0.5) * 0.16;
  const o = precio;
  let hi = o,
    lo = o;
  for (let k = 0; k < 12; k++) {
    precio += (Math.random() - 0.5) * 0.42 + deriva / 12;
    hi = Math.max(hi, precio);
    lo = Math.min(lo, precio);
  }
  velas.push({
    o,
    h: hi,
    l: lo,
    c: precio
  });
  if (velas.length > 900) velas.shift();
};
for (let i = 0; i < 900; i++) nuevaVela();
export const ema = n => {
  const k = 2 / (n + 1),
    r = [];
  velas.forEach((v, i) => r.push(i ? v.c * k + r[i - 1] * (1 - k) : v.c));
  return r;
};
export function backtest(bug, e1, e2, atr) {
  let pos = null,
    total = 0,
    ops = 0;
  const curva = [],
    marcas = [];
  const cerrar = (px, parte) => {
    total += (parte * (px - pos.e) * pos.d) / pos.r;
  };
  for (let i = 0; i < velas.length; i++) {
    const v = velas[i];
    if (pos && i >= pos.i) {
      const d = pos.d,
        contra = d > 0 ? v.l : v.h,
        favor = d > 0 ? v.h : v.l;
      if ((contra - pos.s) * d <= 0) {
        cerrar(pos.s, pos.q);
        pos = null;
      } else {
        if (pos.q === 1 && (favor - pos.t) * d >= 0) {
          cerrar(pos.t, 0.5);
          pos.q = 0.5;
          pos.s = pos.e;
        }
        if (pos.q === 0.5 && (v.c - e1[i]) * d < 0) {
          cerrar(v.c, 0.5);
          pos = null;
        }
      }
    }
    if (!pos && i > 60 && i < velas.length - 1) {
      const d = e1[i] > e2[i] ? 1 : -1,
        toca = d > 0 ? v.l <= e1[i] : v.h >= e1[i];
      if (toca && (v.c - e1[i]) * d > 0 && (v.c - v.o) * d > 0) {
        const e = bug ? v.o : velas[i + 1].o,
          r = 1.5 * atr[i];
        pos = {
          d,
          e,
          r,
          s: e - d * r,
          t: e + d * 1.5 * r,
          q: 1,
          i: i + 1
        };
        total -= 0.04;
        ops++;
        marcas.push({
          i: bug ? i : i + 1,
          e,
          d
        });
      }
    }
    curva.push(total);
  }
  return {
    total,
    ops,
    curva,
    marcas
  };
}
export let bt;
export const recalcular = () => {
  const e1 = ema(21),
    e2 = ema(55),
    atr = [];
  velas.forEach((v, i) => {
    const tr = i ? Math.max(v.h, velas[i - 1].c) - Math.min(v.l, velas[i - 1].c) : v.h - v.l;
    atr.push(i ? atr[i - 1] + (tr - atr[i - 1]) / 14 : tr);
  });
  bt = {
    e1,
    e2,
    mal: backtest(true, e1, e2, atr),
    bien: backtest(false, e1, e2, atr)
  };
};
const enR = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1).replace('.', ',') + ' R';
export const mostrarCifras = () => {
  $('#r-mal').textContent = enR(bt.mal.total);
  $('#r-bien').textContent = enR(bt.bien.total);
};
