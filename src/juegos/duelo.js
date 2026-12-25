import { app } from '../app.js';
import { $ } from '../comun.js';
import { estado } from '../pantallas/lienzo.js';
import { suena } from '../interfaz/sonido.js';
import { avisar, jugando, logro } from '../interfaz/avisos.js';
import { recalcular, velas } from './backtest.js';

// ── Duelo contra el bot: 48 velas nuevas, ~20 segundos
export const duelo = {
  fase: 'inicio',
  paso: 0,
  t: 0,
  yo: 0,
  bot: 0,
  dentro: false,
  honesto: false,
  posBot: 0,
  hist: [],
  fut: [],
  ops: 0
};
export const NV = 48,
  VEL = 2.4;
// velas por segundo
app.velas3 = [];
// rectángulos de las velas visibles, para que la escena las saque del monitor
const pct = n => (n > 0.04 ? '+' : n < -0.04 ? '−' : '') + Math.abs(n).toFixed(1).replace('.', ',') + '%';
export function pasoDuelo(dt) {
  if (duelo.fase !== 'jugando') return;
  duelo.t += dt;
  const hasta = Math.min(NV * 12, Math.floor(duelo.t * VEL * 12));
  while (duelo.paso < hasta) {
    const i = (duelo.paso / 12) | 0,
      k = duelo.paso % 12,
      f = duelo.fut[i];
    if (!k) {
      const previa = velas[velas.length - 1];
      velas.push({
        o: previa.c,
        h: previa.c,
        l: previa.c,
        c: previa.c
      });
      if (velas.length > 900) velas.shift();
      recalcular();
      // el tramposo ya sabe cómo cierra la vela; el honesto solo conoce la anterior
      const sube = duelo.honesto ? previa.c > previa.o : f[11] > previa.c;
      duelo.posBot = (duelo.honesto || Math.random() < 0.86) === sube ? 1 : -1;
    }
    const v = velas[velas.length - 1],
      d = ((f[k] - v.c) / v.c) * 100;
    v.c = f[k];
    v.h = Math.max(v.h, v.c);
    v.l = Math.min(v.l, v.c);
    if (duelo.dentro) duelo.yo += d;
    duelo.bot += d * duelo.posBot * (duelo.honesto ? 0.7 : 1);
    if (duelo.paso % 4 === 3) duelo.hist.push([duelo.yo, duelo.bot]);
    duelo.paso++;
  }
  app.quant.sucia = true;
  $('#q-yo').textContent = pct(duelo.yo);
  $('#q-bot').textContent = pct(duelo.bot);
  if (duelo.paso >= NV * 12) finDuelo();
}
// ── Duelo
export const velasFuera = () => duelo.fase !== 'inicio' && Math.abs(estado.seccion - 1) < 0.75;
const CODIGO = 'señal   = cierre[i] &gt; ema21[i]\nentrada = apertura[i]    <span># ya pasó</span>';
const empezarDuelo = honesto => {
  let p = velas[velas.length - 1].c,
    der = 0;
  const fut = Array.from(
    {
      length: NV
    },
    () => {
      if (Math.random() < 0.3) der = (Math.random() - 0.5) * 1.5;
      return Array.from(
        {
          length: 12
        },
        () => (p += (Math.random() - 0.5) * 0.62 + der / 12)
      );
    }
  );
  Object.assign(duelo, {
    fase: 'cuenta',
    paso: 0,
    t: 0,
    yo: 0,
    bot: 0,
    dentro: false,
    honesto,
    posBot: 0,
    hist: [],
    fut,
    ops: 0
  });
  $('#q-jugar').hidden = true;
  $('#codigo').hidden = true;
  $('#q-op').hidden = false;
  operar(false);
  $('#q-yo').textContent = $('#q-bot').textContent = '0,0%';
  jugando('#h-quant', true);
  app.quant.sucia = true;
  const n = ['3', '2', '1', '¡Ya!'],
    paso = i => {
      if (duelo.fase !== 'cuenta') return;
      avisar(n[i], 0.75);
      suena(i < 3 ? 'click' : 'ok');
      i < 3 ? setTimeout(paso, 650, i + 1) : (duelo.fase = 'jugando');
    };
  paso(0);
  $('#q-op').focus({
    preventScroll: true
  });
};
const operar = si => {
  if (duelo.dentro !== si && duelo.fase === 'jugando') {
    duelo.yo -= 0.03;
    duelo.ops++;
    suena(si ? 'pop' : 'click');
  }
  duelo.dentro = si;
  const b = $('#q-op');
  b.textContent = si ? 'Vender' : 'Comprar';
  b.classList.toggle('dentro', si);
};
function finDuelo() {
  const gano = duelo.yo > duelo.bot;
  duelo.fase = 'fin';
  duelo.dentro = false;
  jugando('#h-quant', false);
  $('#q-op').hidden = true;
  const b = $('#q-jugar');
  b.hidden = false;
  avisar(gano ? '¡Le ganaste!' : 'Ganó el bot', 1.8, gano ? '#a9e2ff' : '#ff6a55');
  suena(gano ? 'trato' : 'mal');
  if (!duelo.honesto) {
    $('#q-texto').textContent =
      (gano ? 'Le ganaste a un tramposo, increíble. ' : 'Sospechoso, ¿no? ') +
      'El bot tiene un bug: decide cuando la vela ya cerró, pero compra al precio de cuando abrió. Es apostar con el resultado puesto.';
    $('#codigo').innerHTML = CODIGO;
    $('#codigo').hidden = false;
    b.textContent = 'Corregir el bug y pedir revancha';
  } else {
    logro('bug');
    $('#q-texto').textContent = gano
      ? 'Le ganaste limpio. Sin el bug, el bot sabe lo mismo que vos. Por eso lo primero que reviso en una estrategia es que no mire el futuro.'
      : 'Esta vez te ganó sin trampa. Sin el bug, el bot sabe lo mismo que vos. Por eso lo primero que reviso en una estrategia es que no mire el futuro.';
    b.textContent = 'Otra vez';
  }
}
$('#q-jugar').onclick = () => {
  if (duelo.fase === 'fin') logro('bug');
  empezarDuelo(duelo.fase === 'fin');
};
$('#q-op').onclick = () => operar(!duelo.dentro);

// ── Turnero
