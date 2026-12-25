import { app } from '../app.js';
import { $, $$, MONO, SANS, TIT, lim, quieto, suave } from '../comun.js';
import { caja, texto } from '../pantallas/lienzo.js';
import { suena } from '../interfaz/sonido.js';
import { logro } from '../interfaz/avisos.js';

// ── Cartuchos: cada proyecto trae su propia demo animada
export let cart = -1,
  tCart = 0;
app.contratado = false;
export const VIDRIERA = [
  {
    n: 'Vently',
    c: '#1f9d6b',
    t: '#fff',
    d: 'CRM para quienes venden por WhatsApp e Instagram: cada cliente avanza por el tablero hasta el cobro. Hecho con Next.js, Prisma y Clerk.',
    ver(g, w, h, t) {
      g.fillStyle = '#0d2a20';
      g.fillRect(0, 0, w, h);
      texto(g, 'Vently', 48, 84, 72, '#fff', 900, TIT);
      const col = ['Nuevo', 'Hablando', 'Propuesta', 'Cobrado'],
        gente = ['Lucía', 'Marcos', 'Ana', 'Julián', 'Caro', 'Nico'];
      col.forEach((c, i) => {
        const x = 48 + i * 300;
        caja(g, x, 124, 284, 556, 10, i === 3 ? '#1f9d6b' : '#17392d');
        texto(g, c, x + 22, 170, 32, '#fff', 700);
      });
      let v = 0;
      const alto = [0, 0, 0, 0];
      gente.forEach((n, i) => {
        const p = Math.max(0, (t * 0.9 - i * 0.55) % 9),
          e = Math.min(3, Math.floor(p)),
          f = suave(lim((p - e - 0.7) / 0.3)),
          x = 48 + Math.min(3, e + (e < 3 ? f : 0)) * 300 + 14,
          y = 196 + (i % 6) * 80;
        if (e === 3) v += 45000 + i * 12000;
        caja(g, x, y, 256, 66, 8, '#fff');
        texto(g, n, x + 18, y + 42, 28, '#0d2a20', 700);
        texto(g, '$ ' + (45 + i * 12) + '.000', x + 238, y + 42, 24, '#4b6b5e', 600, SANS, 'right');
      });
      texto(g, 'Cobrado $ ' + v.toLocaleString('es-AR'), w - 48, 84, 44, '#7df0bd', 900, TIT, 'right');
    }
  },
  {
    n: 'SoloQ Challenge',
    c: '#e7b43a',
    t: '#1c1400',
    d: 'Tabla de posiciones para competir entre amigos, conectada a la API de Riot. Hecho con Next.js y Supabase.',
    ver(g, w, h, t) {
      g.fillStyle = '#1b1608';
      g.fillRect(0, 0, w, h);
      texto(g, 'SoloQ Challenge', 48, 90, 76, '#fff', 900, TIT);
      const j = ['Vos', 'Tano', 'Peque', 'Colo', 'Rulo'].map((n, i) => ({
          n,
          i,
          p: 900 + i * 40 + Math.min(t, 9) * (i ? 22 + 16 * Math.sin(i * 2.3) : 74) + Math.sin(t * 1.3 + i * 2) * 40
        })),
        o = [...j].sort((a, b) => b.p - a.p);
      j.forEach(p => {
        const va = puestos[p.i] ?? p.i;
        puestos[p.i] = va + (o.indexOf(p) - va) * 0.16;
        const y = 132 + puestos[p.i] * 112;
        caja(g, 48, y, 1184, 94, 10, '#2c2412');
        caja(g, 48, y, 1184 * lim(p.p / 1750), 94, 10, p.i ? '#5d4a1b' : '#e7b43a');
        const c = p.i ? '#fff' : '#1c1400';
        texto(g, o.indexOf(p) + 1, 80, y + 64, 54, c, 900, TIT);
        texto(g, p.n, 150, y + 60, 40, c, 700);
        texto(g, Math.round(p.p) + ' puntos', 1206, y + 60, 34, '#fff', 600, SANS, 'right');
      });
    }
  },
  {
    n: 'ValoProComp',
    c: '#ff5a4f',
    t: '#1f0503',
    d: 'Arma composiciones de Valorant y explica por qué conviene cada agente. Hecho con React y TypeScript.',
    ver(g, w, h, t) {
      g.fillStyle = '#20100f';
      g.fillRect(0, 0, w, h);
      texto(g, 'ValoProComp', 48, 90, 76, '#fff', 900, TIT);
      const r = [
          ['Duelista', '#ff5a4f'],
          ['Iniciador', '#ffb14a'],
          ['Controlador', '#8f7bff'],
          ['Centinela', '#4fd6b8'],
          ['Iniciador', '#ffb14a']
        ],
        n = Math.min(5, Math.floor((t % 8) * 1.1));
      r.forEach(([a, c], i) => {
        const x = 48 + i * 240,
          k = lim(((t % 8) * 1.1 - i) * 3),
          y = 140 + (1 - suave(k)) * 40;
        caja(g, x, 140, 224, 330, 12, '#33201e');
        if (k > 0) {
          g.globalAlpha = k;
          caja(g, x, y, 224, 330, 12, c);
          g.fillStyle = '#20100f';
          g.beginPath();
          g.arc(x + 112, y + 118, 54, 0, 7);
          g.fill();
          g.beginPath();
          g.arc(x + 112, y + 262, 92, Math.PI, 0);
          g.fill();
          texto(g, a, x + 112, y + 306, 30, '#fff', 700, SANS, 'center');
          g.globalAlpha = 1;
        }
      });
      texto(g, 'Equilibrio del equipo', 48, 540, 36, '#fff', 600);
      caja(g, 48, 564, 1184, 44, 8, '#33201e');
      caja(g, 48, 564, 1184 * [0.08, 0.2, 0.42, 0.68, 0.9, 1][n], 44, 8, n > 3 ? '#4fd6b8' : '#ff5a4f');
      texto(
        g,
        ['Falta todo', 'Falta información', 'Falta tapar zonas', 'Falta defensa', 'Casi listo', 'Equipo equilibrado'][
          n
        ],
        48,
        664,
        38,
        '#fff',
        600
      );
    }
  },
  {
    n: 'CodeDoc AI',
    c: '#6fb7ff',
    t: '#04152a',
    d: 'Pegás código y Gemini escribe la documentación. Hecho con Next.js y TypeScript.',
    link: 'https://codedoc-ai.vercel.app',
    ver(g, w, h, t) {
      g.fillStyle = '#071627';
      g.fillRect(0, 0, w, h);
      texto(g, 'CodeDoc AI', 48, 90, 76, '#fff', 900, TIT);
      caja(g, 48, 128, 584, 552, 10, '#0e2743');
      caja(g, 652, 128, 580, 552, 10, '#6fb7ff');
      [
        'function total(items) {',
        '  return items.reduce(',
        '    (s, i) => s + i.precio,',
        '    0',
        '  );',
        '}'
      ].forEach((l, i) => texto(g, l, 76, 196 + i * 52, 29, '#bfe0ff', 400, MONO));
      const yy = 176 + ((t * 90) % 330);
      g.fillStyle = 'rgba(111,183,255,.28)';
      g.fillRect(48, yy, 584, 44);
      let q = Math.floor(t * 26) % 260;
      [
        ['total(items)', 44, 900, TIT],
        ['Suma el precio de todos los', 32, 500, SANS],
        ['productos y devuelve el total.', 32, 500, SANS],
        ['', 20, 500, SANS],
        ['Recibe: una lista con precio', 30, 600, SANS],
        ['Devuelve: un número', 30, 600, SANS],
        ['Lista vacía: devuelve 0', 30, 600, SANS]
      ].forEach(([l, tam, pe, fa], i) => {
        texto(g, l.slice(0, Math.max(0, q)), 684, 200 + i * 60, tam, '#04152a', pe, fa);
        q -= l.length;
      });
    }
  }
];
const puestos = [];
export const fiesta = (g, w, h) => {
  const t = Math.floor(performance.now() / 260);
  g.fillStyle = ['#ff3b2f', '#ffd45e', '#38c98b', '#3f8cff', '#b06bff'][t % 5];
  g.fillRect(0, 0, w, h);
  const k = (w / 1280) * (h > w ? 1.35 : 1);
  texto(g, '¡Trato', w / 2, h / 2 - 10 * k, 230 * k, '#fff', 900, TIT, 'center');
  texto(g, 'hecho!', w / 2, h / 2 + 170 * k, 230 * k, '#fff', 900, TIT, 'center');
};
// ── Cartuchos
const vistos = new Set();
$('#cartuchos').innerHTML = VIDRIERA.map(
  (v, i) => `<button data-i="${i}" aria-pressed="false" style="--c:${v.c};--t:${v.t}">${v.n}</button>`
).join('');
$('#cartuchos').onclick = e => {
  const i = e.target.dataset.i;
  if (i !== undefined) elegirCart(+i);
};
export const elegirCart = i => {
  if (i === cart) return;
  $$('#cartuchos button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  suena('click');
  const poner = () => {
    cart = i;
    tCart = performance.now();
    app.quant.sucia = true;
    suena('ok');
  };
  const v = VIDRIERA[i];
  $('#c-texto').textContent = v.d + ' ';
  if (v.link) {
    const a = document.createElement('a');
    a.href = v.link;
    a.textContent = 'Probar ' + v.n;
    $('#c-texto').append(a);
  }
  vistos.add(i);
  if (vistos.size === VIDRIERA.length) logro('cartuchos');
  if (app.escena && !quieto) app.escena.enchufar(i, poner);
  else poner();
};
