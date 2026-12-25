import { app } from '../app.js';
import { C, MONO, SANS, TIT, lim, quieto, tactil } from '../comun.js';
import { estado, pantalla, texto } from './lienzo.js';
import { bt, velas } from '../juegos/backtest.js';
import { SALUDO, consola } from '../interfaz/consola.js';
import { VIDRIERA, cart, fiesta, tCart } from '../juegos/cartuchos.js';
import { NV, VEL, duelo, velasFuera } from '../juegos/duelo.js';

export const quant = pantalla(1280, 720, (g, w, h) => {
  const plano = document.body.classList.contains('plano');
  g.fillStyle = C.tinta;
  g.fillRect(0, 0, w, h);
  if (!plano && estado.seccion < 0.5) return dibujarConsola(g, h);
  if (!plano && estado.seccion > 4.5)
    return estado.seccion > 5.4
      ? app.contratado
        ? fiesta(g, w, h)
        : (texto(g, '¿Hablamos?', w / 2, h / 2 + 50, 220, C.blanco, 900, TIT, 'center'),
          texto(g, 'Tocá el botón rojo', w / 2, h / 2 + 140, 48, C.hielo, 600, SANS, 'center'))
      : cart >= 0
        ? VIDRIERA[cart].ver(g, w, h, (performance.now() - tCart) / 1000)
        : (texto(g, 'Meté un cartucho', w / 2, h / 2 + 10, 110, C.blanco, 900, TIT, 'center'),
          Date.now() % 1200 < 800
            ? texto(g, 'Hay cuatro sobre la mesa', w / 2, h / 2 + 80, 34, C.tenue, 500, SANS, 'center')
            : 0);
  const juega = duelo.fase !== 'inicio',
    N = juega ? 52 : 84,
    base = velas.length - N,
    izq = 44,
    der = w - 118,
    arr = 104,
    aba = juega ? 440 : h - 60,
    paso = (der - izq) / N;
  const vis = velas.slice(-N),
    mx = Math.max(...vis.map(v => v.h)),
    mn = Math.min(...vis.map(v => v.l)),
    Y = p => aba - ((p - mn) / (mx - mn)) * (aba - arr);
  texto(g, 'quantlab', izq, 62, 50, C.blanco, 900, TIT);
  if (duelo.fase === 'jugando') {
    const q = Math.max(0, Math.ceil(NV / VEL - duelo.t));
    texto(g, q + ' s', der + 74, 62, 46, q < 6 ? C.rojo : C.blanco, 900, TIT, 'right');
  } else
    texto(
      g,
      juega ? (duelo.honesto ? 'Bot sin trampa' : 'Bot con trampa') : 'precios en vivo, inventados',
      izq + 190,
      60,
      26,
      C.tenue
    );
  for (let k = 0; k <= 4; k++) {
    const p = mn + ((mx - mn) * k) / 4;
    g.fillStyle = C.panel;
    g.fillRect(izq, Y(p), der - izq, 2);
    texto(g, p.toFixed(1), der + 16, Y(p) + 7, 22, C.tenue);
  }
  const en3d = app.escena && !plano && velasFuera();
  app.velas3 = [];
  vis.forEach((v, i) => {
    const x = izq + i * paso + paso / 2,
      su = v.c >= v.o,
      y0 = Math.min(Y(v.o), Y(v.c)),
      alto = Math.max(4, Math.abs(Y(v.o) - Y(v.c)));
    app.velas3.push([x, y0 + alto / 2, paso * 0.68, alto, Y(v.h), Y(v.l), su]);
    if (en3d) return;
    g.fillStyle = su ? C.sube : C.rojo;
    g.fillRect(x - 1.5, Y(v.h), 3, Y(v.l) - Y(v.h));
    g.fillRect(x - paso * 0.34, y0, paso * 0.68, alto);
  });
  for (const [e, c] of [
    [bt.e1, C.blanco],
    [bt.e2, C.apagado]
  ]) {
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i < N; i++)
      g.lineTo(izq + i * paso + paso / 2, lim(Y(e[base + i] ?? e[e.length - 1]), arr - 14, aba + 14));
    g.stroke();
  }
  if (!juega) return;
  const H = duelo.hist,
    todo = H.flat(),
    hi = Math.max(1, ...todo),
    lo = Math.min(-1, ...todo),
    a2 = 492,
    b2 = h - 40,
    Z = r => b2 - ((r - lo) / (hi - lo)) * (b2 - a2);
  g.fillStyle = C.linea;
  g.fillRect(izq, Z(0), der - izq, 2);
  [
    [1, C.rojo, 'Bot', 7],
    [0, C.blanco, 'Vos', 7]
  ].forEach(([k, c, n, gr]) => {
    g.strokeStyle = c;
    g.lineWidth = gr;
    g.lineJoin = 'round';
    g.beginPath();
    H.forEach((v, i) => g.lineTo(izq + (i / (NV * 3)) * (der - izq - 60), Z(v[k])));
    g.stroke();
    if (H.length) {
      const u = H[H.length - 1];
      texto(g, n, izq + (H.length / (NV * 3)) * (der - izq - 60) + 14, lim(Z(u[k]) + 10, a2, b2 + 8), 34, c, 900, TIT);
    }
  });
});
function dibujarConsola(g, h) {
  let y = 118,
    resto = Math.max(0, Math.floor(app.tipeo));
  const n = resto;
  for (const [s, c] of [...SALUDO, ...consola.lineas]) {
    const v = s.slice(0, resto);
    resto = Math.max(0, resto - s.length);
    texto(g, v, 64, y, 44, c, 400, MONO);
    y += 66;
  }
  if (n > 45) {
    const cur = performance.now() % 1000 < 550 || quieto ? '█' : '';
    texto(g, '> ' + consola.buffer + cur, 64, y, 44, C.hielo, 700, MONO);
    if (!consola.buffer && !consola.lineas.length)
      texto(
        g,
        tactil ? 'Bajá para jugar con mis proyectos' : 'Tu teclado está conectado: escribí ayuda y Enter',
        64,
        h - 60,
        32,
        C.tenue,
        500
      );
  }
}

// ── Cartuchos: cada proyecto trae su propia demo animada

// lo que usan módulos anteriores a este
Object.assign(app, { quant });
