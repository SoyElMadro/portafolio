import { app } from '../app.js';
import { $, CONTACTO } from '../comun.js';
import { suena } from '../interfaz/sonido.js';
import { avisar, logro } from '../interfaz/avisos.js';

// ── Contratar
export const contratar = () => {
  const ya = app.contratado;
  app.contratado = true;
  Object.values(app.P).forEach(p => (p.sucia = true));
  if (app.escena) app.escena.festejar();
  suena('trato');
  avisar('¡Trato hecho!', 2.4, '#ffd45e');
  logro('trato');
  $('#contratar').textContent = 'Otra vez';
  $('#k-titulo').textContent = '¡Buena elección!';
  if (CONTACTO.mail) {
    navigator.clipboard
      ?.writeText(CONTACTO.mail)
      .then(
        () =>
          ($('#k-texto').textContent =
            `Copié ${CONTACTO.mail}. Pegalo en un mensaje nuevo y contame qué querés construir.`)
      )
      .catch(() => {});
    if (!ya) $('#k-texto').textContent = `Escribime a ${CONTACTO.mail} y contame qué querés construir.`;
  }
};
$('#contratar').onclick = contratar;
// al alejarse de un juego, se corta solo
