import { app } from '../app.js';
import { $, $$, SANS, TIT, horaBA } from '../comun.js';
import { caja, estado, pantalla, texto } from '../pantallas/lienzo.js';
import { suena } from '../interfaz/sonido.js';
import { avisar, logro } from '../interfaz/avisos.js';
import { fiesta } from './cartuchos.js';

// ── Celular con el mercado
const AVISOS = [
  ['mesa', 'Mesa de comedor', 'Merlo', '$ 85.000', '#c98f5a'],
  ['heladera', 'Heladera con freezer', 'Morón', '$ 240.000', '#dfe7ec'],
  ['sillón', 'Sillón de dos cuerpos', 'Ituzaingó', '$ 130.000', '#6f8fb0'],
  ['mesa', 'Mesa ratona', 'Castelar', '$ 38.000', '#8d5d3b'],
  ['heladera', 'Heladera bajo mesada', 'Merlo', '$ 115.000', '#b9c6ce'],
  ['sillón', 'Sillón individual', 'Haedo', '$ 62.000', '#b4695b']
];
const dibujo = (g, tipo, x, y, c) => {
  const r = (a, b, w, h, q = 5, col = c) => caja(g, x + a, y + b, w, h, q, col);
  if (tipo === 'mesa') {
    r(18, 52, 104, 13);
    r(27, 65, 10, 44);
    r(103, 65, 10, 44);
  } else if (tipo === 'heladera') {
    r(42, 14, 56, 98, 7);
    r(42, 46, 56, 3, 0, '#5a6a78');
    r(50, 28, 4, 12, 2, '#5a6a78');
    r(50, 56, 4, 24, 2, '#5a6a78');
  } else {
    r(22, 38, 96, 44, 12);
    r(12, 58, 24, 44, 9);
    r(104, 58, 24, 44, 9);
    r(30, 74, 80, 24, 6, '#ffffff55');
    r(22, 100, 8, 10, 2, '#3a2a22');
    r(110, 100, 8, 10, 2, '#3a2a22');
  }
};
export const celu = pantalla(600, 1240, (g, w, h) => {
  if (app.contratado && estado.seccion > 5.4) return fiesta(g, w, h);
  const n = estado.noche,
    fondo = n ? '#1c2434' : '#fff',
    tinta = n ? '#fff' : '#1c2434',
    bajo = n ? '#2b3650' : '#eef1f5',
    gris = n ? '#b8c2d6' : '#5a6478';
  g.fillStyle = fondo;
  g.fillRect(0, 0, w, h);
  texto(g, horaBA().slice(0, 5), 44, 56, 26, tinta, 600);
  texto(g, 'adry.usa2', 36, 134, 60, tinta, 900, TIT);
  if (estado.charla) {
    const [t, nom, zona, pr, col] = estado.charla.a,
      s = (performance.now() - estado.charla.t) / 1000;
    caja(g, 36, 166, 528, 330, 12, bajo);
    g.save();
    g.translate(180, 170);
    g.scale(1.7, 1.7);
    dibujo(g, t, 0, 0, col);
    g.restore();
    texto(g, nom, 60, 410, 34, tinta, 700);
    texto(g, `${zona}, ${pr}`, 60, 460, 32, gris, 600);
    const glob = (m, y, mio) => {
      g.font = `500 30px ${SANS}`;
      const an = g.measureText(m).width + 44;
      caja(g, mio ? 564 - an : 36, y, an, 70, 16, mio ? '#1f9d55' : bajo);
      texto(g, m, mio ? 586 - an : 58, y + 45, 30, mio ? '#fff' : tinta);
    };
    glob('Hola, ¿sigue disponible?', 540, true);
    if (s > 0.9) glob(s > 1.9 ? '¡Sí! Te lo guardo' : 'escribiendo...', 632, false);
    if (s > 2.9) glob('Genial, paso hoy', 724, true);
    if (s > 3.9) glob('Dale, te espero', 816, false);
    texto(g, 'Conversación de ejemplo', 300, 1190, 26, gris, 500, SANS, 'center');
    return;
  }
  caja(g, 36, 166, 528, 76, 12, bajo);
  texto(g, estado.cat || 'Buscar cerca de tu casa', 62, 214, 30, estado.cat ? tinta : gris, 500);
  const l = AVISOS.filter(a => !estado.cat || a[0] === estado.cat);
  texto(g, `${l.length} avisos`, 36, 296, 28, gris);
  l.slice(0, 5).forEach(([t, nom, zona, pr, col], i) => {
    const y = 322 + i * 176;
    caja(g, 36, y, 528, 158, 12, bajo);
    caja(g, 48, y + 12, 140, 134, 8, n ? '#3b4869' : '#dbe2ea');
    dibujo(g, t, 48, y + 10, col);
    texto(g, nom, 210, y + 50, 28, tinta, 600);
    texto(g, zona, 210, y + 86, 25, gris);
    texto(g, pr, 210, y + 130, 34, tinta, 700);
  });
  if (l.length < 5) {
    const y = 322 + l.length * 176 + 10;
    caja(g, 36, y, 528, 82, 12, '#1f9d55');
    texto(g, 'Escribir por WhatsApp', 300, y + 53, 32, '#fff', 600, SANS, 'center');
  }
});
// ── Mercado
let sacados = 0;
estado.charla = null;
const sacar = (tipo, n) => {
  estado.cat = tipo;
  estado.charla = null;
  celu.sucia = true;
  sacados += n;
  if (app.escena) app.escena.sacar(tipo, n);
  if (sacados >= 12) logro('mudanza');
  $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === tipo));
};
$$('[data-cat]').forEach(b => (b.onclick = () => sacar(b.dataset.cat, 3)));
$('#mudanza').onclick = () => {
  sacar('', 14);
  avisar('¡Mudanza!', 1.2);
};
export const charlar = (tipo, i) => {
  const l = AVISOS.filter(a => a[0] === tipo),
    a = l[i % l.length];
  estado.charla = {
    a,
    t: performance.now()
  };
  celu.sucia = true;
  suena('pop');
};
