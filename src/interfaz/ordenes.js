import { app } from '../app.js';
import { $, C } from '../comun.js';
import { aHex, deHex } from '../color.js';
import { estado } from '../pantallas/lienzo.js';
import { ponerSonido, son } from './sonido.js';
import { consola, decir } from './consola.js';
import { quant } from '../pantallas/monitor.js';
import { cubrir, pelea } from '../juegos/esquivar.js';
import { contratar } from '../juegos/contratar.js';
import { ponerColor } from './pintura.js';
import { abrirMezcla } from './mezclador.js';
import { cambiarLuz, ir } from './navegacion.js';

const ordenes = {
  ayuda: () => decir('proyectos, stack, luz, color,', 'sonido, medir, sudo contratar'),
  proyectos: () => decir('backtest, turnero, companion,', 'mercado, mas'),
  stack: () => decir('React, Next.js, TypeScript, Node,', 'Python, C#, Java, PHP, MySQL'),
  medir: async () => {
    if (!app.escena) return;
    decir('Midiendo cinco segundos...');
    quant.sucia = true;
    const m = await app.escena.medidor();
    decir(
      `${m.fps} cuadros/s, peor momento ${m.peor}`,
      `${m.dibujos} dibujos, ${Math.round(m.triangulos / 1000)} mil triángulos`
    );
    quant.sucia = true;
  },
  color: abrirMezcla,
  sonido: () => {
    ponerSonido(!son.on);
    decir(son.on ? 'Con sonido' : 'Sin sonido');
  },
  luz: () => {
    cambiarLuz();
    decir(estado.noche ? 'Luz apagada' : 'Luz prendida');
  },
  atacar: () => {
    ir('turnero');
    setTimeout(() => $('#lanzar').click(), 2200);
  },
  contacto: () => ir('contacto'),
  backtest: () => ir('backtest'),
  turnero: () => ir('turnero'),
  companion: () => ir('companion'),
  mercado: () => ir('mercado'),
  mas: () => ir('mas'),
  'sudo contratar': () => {
    decir(['Permiso concedido', C.hielo]);
    setTimeout(() => ir('contacto'), 900);
    setTimeout(contratar, 3600);
  }
};
app.tecla = () => {};
addEventListener('keydown', e => {
  app.tecla(e.code, true);
  if (pelea.on && e.key.toLowerCase() === 'e') {
    e.preventDefault();
    if (!e.repeat) cubrir();
    return;
  }
  if (
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    document.body.classList.contains('eligiendo') ||
    document.body.classList.contains('simple') ||
    estado.seccion > 0.5 ||
    e.target.closest('a,button,input')
  )
    return;
  if (e.key === 'Enter') {
    const o = consola.buffer.trim().toLowerCase();
    consola.buffer = '';
    if (!o) return;
    decir(['> ' + o, C.hielo]);
    const rgb = o.startsWith('color ') && deHex(o.slice(6));
    if (rgb) {
      ponerColor(rgb, true);
      app.escena ? app.escena.volcar(false) : 0;
      decir('Pintado de ' + aHex(rgb));
    } else Object.hasOwn(ordenes, o) ? ordenes[o]() : decir('No conozco esa orden. Probá con ayuda');
  } else if (e.key === 'Backspace') consola.buffer = consola.buffer.slice(0, -1);
  else if (e.key.length === 1 && consola.buffer.length < 34) {
    if (e.key === ' ') {
      if (!consola.buffer) return;
      e.preventDefault();
    }
    consola.buffer += e.key;
    app.tipeo = 99;
  }
  quant.sucia = true;
});
addEventListener('keyup', e => app.tecla(e.code, false));

// ─── Arranque ───
