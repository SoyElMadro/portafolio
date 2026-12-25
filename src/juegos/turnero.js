import { app } from '../app.js';
import { $, C, MONO, SANS, TIT, quieto } from '../comun.js';
import { caja, estado, pantalla, texto } from '../pantallas/lienzo.js';
import { suena } from '../interfaz/sonido.js';
import { avisar, logro } from '../interfaz/avisos.js';
import { fiesta } from './cartuchos.js';

// ── Turnero: 60 pedidos por el mismo turno contra una "base" con o sin índice único
const NOMBRES = ['Sofía', 'Bruno', 'Mía', 'Tomás', 'Lola', 'Fede', 'Juli', 'Santi', 'Cami', 'Lean', 'Vale', 'Gus'];
export const ataque = {
  on: false,
  llegaron: 0,
  anotados: 0,
  rebotes: 0,
  primero: '',
  total: 60,
  roto: 0
};
export let conIndice = false;
export const terminal = pantalla(1080, 696, (g, w, h) => {
  if (app.contratado && estado.seccion > 5.4) return fiesta(g, w, h);
  const a = ataque,
    mal = a.anotados > 1,
    bien = a.anotados === 1;
  g.fillStyle = mal ? '#ff4a38' : C.tinta;
  g.fillRect(0, 0, w, h);
  const c = mal ? '#1c0603' : C.blanco,
    c2 = mal ? '#5a120a' : C.tenue;
  texto(g, 'Turnero', 36, 74, 60, c, 900, TIT);
  texto(g, 'Peluquería Ana, hoy', w - 36, 70, 30, c2, 500, SANS, 'right');
  caja(g, 36, 104, w - 72, 330, 10, mal ? '#ffd9d2' : bien ? C.hielo : C.panel);
  const d = mal || bien ? '#1c0603' : C.blanco;
  texto(g, '16:00', 66, 186, 70, d, 900, TIT);
  if (mal) {
    texto(g, a.anotados, 66, 390, 210, d, 900, TIT);
    g.font = `900 210px ${TIT}`;
    const an = g.measureText(a.anotados).width;
    texto(g, 'personas en', 90 + an, 312, 58, d, 900, TIT);
    texto(g, 'el mismo turno', 90 + an, 372, 58, d, 900, TIT);
  } else {
    texto(g, bien ? a.primero : 'Libre', 66, 330, 130, d, 900, TIT);
    if (bien) texto(g, 'Turno confirmado', 70, 396, 38, d, 600);
  }
  texto(g, a.llegaron ? `Pedidos ${a.llegaron}` : 'Esperando clientes', 36, 510, 46, c, 700);
  if (a.rebotes) texto(g, `Rebotados ${a.rebotes}`, w - 36, 510, 46, C.hielo, 700, SANS, 'right');
  texto(
    g,
    mal
      ? 'La base no se defiende: entran todos'
      : conIndice
        ? a.rebotes
          ? 'error 23505: horario ya reservado'
          : 'índice único activo'
        : 'sin índice único',
    36,
    590,
    34,
    c2,
    400,
    MONO
  );
  caja(g, 36, 628, w - 72, 24, 6, mal ? '#b8281a' : C.panel);
  if (a.llegaron) caja(g, 36, 628, ((w - 72) * a.llegaron) / a.total, 24, 6, mal ? '#1c0603' : C.hielo);
});
// un pedido llega a la base; devuelve si entró
export const llega = i => {
  const a = ataque;
  a.llegaron++;
  const entra = !conIndice || !a.anotados;
  if (entra) {
    if (!a.anotados) a.primero = NOMBRES[i % 12];
    a.anotados++;
  } else a.rebotes++;
  terminal.sucia = true;
  if (a.llegaron >= a.total) setTimeout(finAtaque, 500);
  return entra;
};
// ── Turnero
export const ponerIndice = v => {
  if (ataque.on) return;
  conIndice = v;
  Object.assign(ataque, {
    llegaron: 0,
    anotados: 0,
    rebotes: 0
  });
  $('#con-indice').setAttribute('aria-pressed', v);
  $('#sin-indice').setAttribute('aria-pressed', !v);
  $('#con-indice').classList.remove('tiembla');
  terminal.sucia = true;
  suena('click');
  if (app.escena) app.escena.proteger(v);
};
$('#con-indice').onclick = () => ponerIndice(true);
$('#sin-indice').onclick = () => ponerIndice(false);
$('#lanzar').onclick = () => {
  if (ataque.on) return;
  Object.assign(ataque, {
    on: true,
    llegaron: 0,
    anotados: 0,
    rebotes: 0
  });
  terminal.sucia = true;
  $('#lanzar').disabled = true;
  avisar('¡Al ataque!', 1);
  if (app.escena && !quieto) app.escena.lanzar(ataque.total);
  else for (let i = 0; i < ataque.total; i++) llega(i);
};
function finAtaque() {
  ataque.on = false;
  $('#lanzar').disabled = false;
  const mal = ataque.anotados > 1;
  if (mal) {
    if (app.escena) app.escena.reventar();
    suena('pum');
    avisar('¡Pum!', 1.5, '#ff4a38');
    logro('rompe');
    $('#t-texto').textContent =
      `Entraron ${ataque.anotados} personas en el mismo turno. La app miró si estaba libre y todos lo vieron libre a la vez. Ahora poné la protección y atacá de nuevo.`;
    $('#con-indice').classList.add('tiembla');
  } else {
    avisar('Aguantó', 1.6, '#a9e2ff');
    suena('trato');
    logro('muro');
    $('#t-texto').textContent =
      `Turno para ${ataque.primero}. Los otros ${ataque.rebotes} rebotaron y pueden elegir otro horario. Una sola línea en la base alcanza para que nadie quede anotado a la misma hora que otro.`;
  }
}

// ── Esquivar
