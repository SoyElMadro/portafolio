import { app } from '../app.js';
import { $ } from '../comun.js';
import { suena } from './sonido.js';

// ── Carteles grandes y logros
export const avisar = (t, seg = 1.1, color = '#fff') => {
  const a = $('#aviso');
  a.textContent = t;
  a.style.color = color;
  a.style.setProperty('--d', seg + 's');
  a.classList.remove('ya');
  void a.offsetWidth;
  a.classList.add('ya');
};
export const destello = id => {
  const e = $(id);
  e.classList.remove('ya');
  void e.offsetWidth;
  e.classList.add('ya');
};
const LOGROS = {
  pintor: ['Pintor', 'Volcaste tu color sobre el escritorio'],
  bug: ['Cazador de bugs', 'Descubriste por qué ganaba el bot'],
  rompe: ['Rompebases', 'Metiste a todos en el mismo turno'],
  muro: ['Muro de contención', 'La base aguantó los 60 pedidos'],
  reflejos: ['Reflejos', 'Acertaste 7 o más con la app'],
  mudanza: ['Fletero', 'Sacaste 12 muebles del celular'],
  cartuchos: ['Coleccionista', 'Probaste los cuatro cartuchos'],
  trato: ['Trato hecho', 'Apretaste el botón más importante']
};
const ganados = new Set();
let colaToast = Promise.resolve();
const listarLogros = () =>
  ($('#logros').innerHTML = Object.entries(LOGROS)
    .map(([k, [n]]) => `<li class="${ganados.has(k) ? 'si' : ''}">${n}</li>`)
    .join(''));
export const logro = k => {
  if (ganados.has(k)) return;
  ganados.add(k);
  listarLogros();
  const n = ganados.size,
    todos = n === Object.keys(LOGROS).length;
  colaToast = colaToast.then(async () => {
    const t = $('#toast');
    t.innerHTML = `<b>${LOGROS[k][0]}</b><span>${LOGROS[k][1]}. Logro ${n} de ${Object.keys(LOGROS).length}</span>`;
    t.classList.add('ya');
    suena('logro');
    await new Promise(r => setTimeout(r, 3000));
    t.classList.remove('ya');
    await new Promise(r => setTimeout(r, 500));
    if (todos) {
      avisar('¡Los 8 logros!', 2.4, '#ffd45e');
      if (app.escena) app.escena.arcoiris();
    }
  });
};
listarLogros();
export const jugando = (id, si) => $(id).classList.toggle('jugando', si);
