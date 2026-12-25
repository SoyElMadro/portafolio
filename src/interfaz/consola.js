import { app } from '../app.js';
import { C, quieto } from '../comun.js';

// ── Consola del monitor central (en la portada se puede escribir)
export const consola = {
  lineas: [],
  buffer: ''
};
export const SALUDO = [
  ['> whoami', C.hielo],
  ['Gonzalo, desarrollador full stack', C.blanco]
];
export const decir = (...l) => {
  consola.lineas.push(...l.map(x => (Array.isArray(x) ? x : [x, C.blanco])));
  consola.lineas = consola.lineas.slice(-7);
};
app.tipeo = quieto ? 99 : 0;
