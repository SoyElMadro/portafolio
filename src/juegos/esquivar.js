import { app } from '../app.js';
import { $, C, MONO, TIT, lim } from '../comun.js';
import { caja, estado, pantalla, parrafo, texto } from '../pantallas/lienzo.js';
import { suena } from '../interfaz/sonido.js';
import { avisar, destello, jugando, logro } from '../interfaz/avisos.js';
import { fiesta } from './cartuchos.js';

// ── Segundo monitor: el juego de esquivar. Con la app, el panel avisa qué viene.
app.reloj = 0;
export const pelea = {
  on: false,
  con: false,
  i: -1,
  lista: [],
  bien: 0,
  tipo: '',
  u: 0,
  protege: 0,
  espera: 0,
  res: ''
};
export const panel = pantalla(720, 1280, (g, w, h) => {
  if (app.contratado && estado.seccion > 5.4) return fiesta(g, w, h);
  const p = pelea;
  g.fillStyle = C.tinta;
  g.fillRect(0, 0, w, h);
  if (p.on && !p.con) {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    texto(g, '?', w / 2, 760, 560, '#3a3a3a', 900, TIT, 'center');
    texto(g, 'Sin la app', w / 2, 1180, 60, '#8a8a8a', 900, TIT, 'center');
    return;
  }
  texto(g, 'Jax OTP Companion', 44, 82, 52, C.blanco, 900, TIT);
  if (p.on) {
    const golpe = p.tipo === 'golpe';
    g.fillStyle = !p.tipo ? C.panel : golpe ? C.hielo : '#ff4a38';
    g.beginPath();
    g.roundRect(44, 116, 632, 800, 12);
    g.fill();
    const c = p.tipo ? '#14100f' : C.blanco;
    if (p.tipo) {
      texto(g, golpe ? 'Golpe' : 'Hacha', w / 2, 330, 190, c, 900, TIT, 'center');
      texto(g, golpe ? 'E' : 'X', w / 2, 690, 400, c, 900, TIT, 'center');
      texto(g, golpe ? 'Tocá E' : 'No toques nada', w / 2, 830, 84, c, 900, TIT, 'center');
    } else texto(g, 'Preparate', w / 2, 560, 120, c, 900, TIT, 'center');
    caja(g, 44, 956, 632, 60, 8, C.panel);
    caja(g, 44, 956, 632 * lim(p.u), 60, 8, C.blanco);
    texto(g, `${p.bien} de ${Math.max(0, p.i)}`, 44, 1130, 96, C.blanco, 900, TIT);
    return;
  }
  caja(g, 44, 116, 632, 64, 6, C.hielo);
  texto(g, 'En partida', 66, 160, 32, '#14100f', 700);
  const s = 252 + Math.floor(app.reloj);
  texto(g, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 654, 160, 32, '#14100f', 700, MONO, 'right');
  texto(g, 'Jax', 44, 300, 130, C.blanco, 900, TIT);
  texto(g, 'contra Darius, top', 234, 296, 36, C.tenue, 500);
  texto(g, 'Runas', 44, 384, 30, C.tenue);
  texto(g, 'Grasp + Inspiración', 44, 430, 42, C.blanco, 600);
  texto(g, 'Hechizos', 44, 500, 30, C.tenue);
  texto(g, 'Flash + Teleport', 44, 546, 42, C.blanco, 600);
  ['E', 'Q', 'W'].forEach((k, i) => {
    caja(g, 44 + i * 118, 590, 100, 100, 8, C.hielo);
    texto(g, k, 94 + i * 118, 662, 60, '#14100f', 900, TIT, 'center');
  });
  texto(g, 'Ahora', 44, 800, 60, C.blanco, 900, TIT);
  let y =
    parrafo(
      g,
      'La E esquiva los golpes básicos, pero no el giro del hacha. Guardala para cuando venga a pegarte.',
      44,
      860,
      632,
      38,
      52,
      C.blanco
    ) + 10;
  const k = (app.reloj % 9) / 9;
  caja(g, 44, y, 632, 34, 6, C.panel);
  caja(g, 44, y, Math.max(8, 632 * k), 34, 6, k > 0.9 ? C.hielo : C.rojo);
  texto(g, k > 0.9 ? 'E lista' : 'E enfriando', 44, y + 84, 38, C.blanco, 600);
  texto(g, 'Partida de ejemplo', 44, h - 40, 26, C.tenue);
});
// ── Esquivar
const TOTAL = 8,
  res = {
    sin: -1,
    con: -1
  };
const empezarPelea = con => {
  const l = Array.from(
    {
      length: TOTAL
    },
    (_, i) => (i < 5 ? 'golpe' : 'hacha')
  ).sort(() => Math.random() - 0.5);
  Object.assign(pelea, {
    on: true,
    con,
    i: 0,
    lista: l,
    bien: 0,
    tipo: '',
    u: 0,
    protege: 0,
    espera: 1.5,
    res: ''
  });
  $('#j-botones').hidden = true;
  $('#j-e').hidden = false;
  jugando('#h-jax', true);
  avisar(con ? 'Con la app' : 'A ciegas', 1.3);
  panel.sucia = true;
};
export const cubrir = () => {
  if (!pelea.on || pelea.protege > -0.18) return;
  pelea.protege = 0.4;
  destello('#escudo');
  suena('escudo');
};
export function pasoPelea(dt) {
  const p = pelea;
  if (!p.on) return;
  p.protege -= dt;
  panel.sucia = true;
  if (p.espera > 0) {
    p.espera -= dt;
    if (p.espera <= 0) {
      p.tipo = p.lista[p.i];
      p.u = 0;
      if (app.escena) app.escena.disparar(p.tipo, p.con);
      suena('pop');
    }
    return;
  }
  p.u += dt / (1.35 - p.i * 0.04);
  if (p.u < 1) return;
  const cubierto = p.protege > 0,
    bien = (p.tipo === 'golpe') === cubierto;
  p.i++;
  if (bien) p.bien++;
  if (app.escena) app.escena.resolver(p.tipo, cubierto);
  if (p.tipo === 'golpe') {
    avisar(bien ? ['¡Esquivado!', '¡Bien ahí!', '¡Limpio!'][p.i % 3] : '¡Te pegó!', 0.8, bien ? '#a9e2ff' : '#ff6a55');
    if (!bien) destello('#golpe');
  } else {
    avisar(bien ? 'Bien, era hacha' : 'Era hacha', 0.8, bien ? '#a9e2ff' : '#ff6a55');
    if (!bien) destello('#golpe');
  }
  suena(bien ? 'ok' : 'mal');
  p.tipo = '';
  p.espera = 0.75;
  p.u = 0;
  if (p.i >= TOTAL) (setTimeout(finPelea, 800), (p.espera = 99));
}
function finPelea() {
  const p = pelea;
  if (!p.on) return;
  p.on = false;
  res[p.con ? 'con' : 'sin'] = p.bien;
  $('#j-sin').textContent = res.sin < 0 ? 'sin jugar' : `${res.sin} de ${TOTAL}`;
  $('#j-con').textContent = res.con < 0 ? 'sin jugar' : `${res.con} de ${TOTAL}`;
  $('#j-botones').hidden = false;
  $('#j-e').hidden = true;
  jugando('#h-jax', false);
  panel.sucia = true;
  avisar(`${p.bien} de ${TOTAL}`, 1.8);
  if (p.con) {
    if (p.bien >= 7) logro('reflejos');
    $('#j-texto').textContent =
      res.sin >= 0 && p.bien > res.sin
        ? `De ${res.sin} a ${p.bien}. Eso hace la app: te dice en el momento justo qué se esquiva y qué no.`
        : 'Con la app sabés qué viene antes de que llegue. Después es cuestión de reflejos.';
    $('#j-jsin').classList.remove('fuerte');
  } else {
    $('#j-texto').textContent =
      'A ciegas estás adivinando. Ahora jugá con la app: el segundo monitor te avisa qué viene.';
    $('#j-jsin').classList.remove('fuerte');
    $('#j-jcon').classList.add('fuerte');
  }
}
$('#j-jsin').onclick = () => empezarPelea(false);
$('#j-jcon').onclick = () => empezarPelea(true);
$('#j-e').onpointerdown = e => {
  e.preventDefault();
  cubrir();
};
$('#j-e').onclick = e => {
  if (!e.detail) cubrir();
};

// ── Mercado
