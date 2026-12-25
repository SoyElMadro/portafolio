import { app } from '../app.js';
import { $ } from '../comun.js';
import { aHex, lumin, mezcla } from '../color.js';
import { estado } from '../pantallas/lienzo.js';
import { jugando } from './avisos.js';
import { duelo } from '../juegos/duelo.js';
import { panel, pelea } from '../juegos/esquivar.js';
import { celu } from '../juegos/mercado.js';
import { sobreFondo } from './pintura.js';

// al alejarse de un juego, se corta solo
export const cortarJuegos = s => {
  if ((duelo.fase === 'cuenta' || duelo.fase === 'jugando') && Math.abs(s - 1) > 0.7) {
    duelo.fase = 'inicio';
    $('#q-op').hidden = true;
    $('#q-jugar').hidden = false;
    jugando('#h-quant', false);
  }
  if (pelea.on && Math.abs(s - 3) > 0.7) {
    pelea.on = false;
    $('#j-botones').hidden = false;
    $('#j-e').hidden = true;
    jugando('#h-jax', false);
    panel.sucia = true;
    if (app.escena) app.escena.resolver('nada', false);
  }
};
export let luzManual = null;
export const ponerNoche = n => {
  if (n === estado.noche) return;
  estado.noche = n;
  celu.sucia = true;
  document.documentElement.style.setProperty(
    '--plato',
    aHex(mezcla(app.base, [0, 0, 0], n ? 0.72 : lumin(app.base) > 0.3 ? 0 : 0.26))
  );
  sobreFondo();
  const b = $('#luz');
  b.setAttribute('aria-pressed', n);
  b.textContent = n ? 'Prender la luz' : 'Apagar la luz';
};
export const cambiarLuz = () => {
  luzManual = !estado.noche;
  ponerNoche(luzManual);
};
$('#luz').onclick = cambiarLuz;
export const ir = id => $('#' + id).scrollIntoView();
export const SECC = ['inicio', 'backtest', 'turnero', 'companion', 'mercado', 'mas', 'contacto'];
