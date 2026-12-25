import { app } from './app.js';
import { $, $$, horaBA, lim, quieto, suave } from './comun.js';
import { estado } from './pantallas/lienzo.js';
import { mostrarCifras, nuevaVela, recalcular } from './juegos/backtest.js';
import { duelo, pasoDuelo } from './juegos/duelo.js';
import { quant } from './pantallas/monitor.js';
import { panel, pasoPelea } from './juegos/esquivar.js';
import { celu } from './juegos/mercado.js';
import { P, pintar } from './pantallas/todas.js';
import { ponerColor } from './interfaz/pintura.js';
import { SECC } from './interfaz/navegacion.js';

// ─── Arranque ───
app.escena = null;
app.arranco = false;
recalcular();
mostrarCifras();
ponerColor(app.base);
export const fuentes = Promise.all(
  [
    '900 40px "Darker Grotesque"',
    '500 20px "Instrument Sans"',
    '600 20px "Instrument Sans"',
    '400 20px "JetBrains Mono"',
    '700 20px "JetBrains Mono"'
  ].map(f => document.fonts.load(f).catch(() => {}))
);
fuentes.then(() => Object.values(P).forEach(p => (p.sucia = true)));
let topes = [],
  altoV = innerHeight;
// posición de cada sección, medida solo cuando cambia el diseño
export const medirSecciones = () => {
  altoV = innerHeight;
  topes = SECC.map(id => $('#' + id).getBoundingClientRect().top + scrollY);
};
export const leerSeccion = () => {
  let s = 0;
  for (let i = 1; i < topes.length; i++) s += suave(lim((altoV * 0.98 - topes[i] + scrollY) / (altoV * 0.8)));
  return s;
};
medirSecciones();
new ResizeObserver(medirSecciones).observe($('main'));
addEventListener('resize', medirSecciones);
export let ultimoTic = 0;
let tVela = 0;
let cursorAntes = false;
app.dibujadas = false;
let horaAntes = '';
export function tic(ahora) {
  // lógica de las pantallas, 10 veces por segundo
  const dt = Math.min(0.3, (ahora - ultimoTic) / 1000);
  ultimoTic = ahora;
  const s = estado.seccion,
    plano = document.body.classList.contains('plano');
  if (!quieto) {
    app.tipeo += dt * 28;
    app.reloj += dt;
    tVela += dt;
    if (tVela > 0.4 && duelo.fase === 'inicio') {
      tVela = 0;
      nuevaVela();
      recalcular();
      if (plano || (s > 0.4 && s < 1.6)) {
        mostrarCifras();
        quant.sucia = true;
      }
    }
    if (plano) {
      pasoDuelo(dt);
      pasoPelea(dt);
    }
    if (estado.charla && Math.abs(s - 4) < 1) celu.sucia = true;
    if (!plano && s > 4.5) quant.sucia = true;
    const cursor = performance.now() % 1000 < 550;
    if (s < 0.6 && (app.tipeo < 60 || cursor !== cursorAntes)) quant.sucia = true;
    cursorAntes = cursor;
    if (plano || Math.abs(s - 3) < 0.8) panel.sucia = true;
  }
  const hm = horaBA().slice(0, 5);
  if (hm !== horaAntes) $('#hora').textContent = horaAntes = hm;
  for (const k in P)
    if (P[k].sucia) {
      pintar(P[k]);
      app.dibujadas = true;
    }
}
export function modoPlano(motivo) {
  console.info('Sin 3D, muestro las demos planas:', motivo);
  document.body.classList.add('plano');
  $$('.pant').forEach(d => d.append(P[d.dataset.p].cv));
  Object.values(P).forEach(p => (p.sucia = true));
  setInterval(() => tic(performance.now()), 100);
}
