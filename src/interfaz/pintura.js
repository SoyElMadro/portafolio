import { app } from '../app.js';
import { $, C } from '../comun.js';
import { aHex, aHsl, deHsl, lumin, mezcla } from '../color.js';
import { estado } from '../pantallas/lienzo.js';
import { SALUDO, consola } from './consola.js';
import { P } from '../pantallas/todas.js';

app.pintarEscena = () => {};
export const sobreFondo = () =>
  document.body.classList.toggle(
    'claro',
    1.05 / (lumin(app.base) + 0.05) < 3.6 && !estado.noche && !document.body.classList.contains('rayos')
  );
export function ponerColor(rgb, guardar) {
  app.base = rgb.map(v => Math.round(v));
  const [h, s] = aHsl(app.base),
    sat = Math.min(1, s * 1.2),
    st = document.documentElement.style,
    antes = {
      ...C
    };
  // sobre azules y celestes, el acento celeste se perdería: pasa a amarillo
  C.hielo = s > 0.15 && h > 165 && h < 252 ? '#ffd45e' : '#a9e2ff';
  C.tinta = deHsl(h, 0.33 * sat, 0.08);
  C.panel = deHsl(h, 0.28 * sat, 0.14);
  C.linea = deHsl(h, 0.26 * sat, 0.25);
  C.tenue = deHsl(h, 0.24 * sat, 0.74);
  C.apagado = deHsl(h, 0.2 * sat, 0.38);
  const cambio = Object.fromEntries(
    Object.keys(antes)
      .filter(k => k !== 'sube')
      .map(k => [antes[k], C[k]])
  );
  for (const l of [...SALUDO, ...consola.lineas]) l[1] = cambio[l[1]] || l[1];
  for (const [k, v] of [
    ['base', aHex(app.base)],
    ['acento', C.hielo],
    ['tinta', C.tinta],
    ['gris', deHsl(h, 0.14 * sat, 0.35)],
    ['suave', deHsl(h, 0.32 * sat, 0.93)],
    ['suave2', deHsl(h, 0.28 * sat, 0.87)],
    ['plato', aHex(mezcla(app.base, [0, 0, 0], estado.noche ? 0.72 : lumin(app.base) > 0.3 ? 0 : 0.26))]
  ])
    st.setProperty('--' + k, v);
  sobreFondo();
  Object.values(P).forEach(p => (p.sucia = true));
  if (document.activeElement !== $('#hex')) $('#hex').value = aHex(app.base);
  const l = lumin(app.base);
  $('#consejo').textContent =
    l > 0.4
      ? 'Es muy claro. Te recomiendo uno más oscuro: las pantallas resaltan más.'
      : l > 0.1
        ? 'Queda bien. Un poco más oscuro queda mejor todavía.'
        : 'Los oscuros son los que mejor quedan. Muy buena elección.';
  if (guardar)
    try {
      localStorage.setItem('color', aHex(app.base));
    } catch {}
}

// ── Mezclador: tres gotas RGB que se funden con la del centro. La distancia de cada una es su canal.
