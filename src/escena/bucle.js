import { app } from '../app.js';
import { $, horaBA, quieto } from '../comun.js';
import { estado } from '../pantallas/lienzo.js';
import { quant } from '../pantallas/monitor.js';
import { P, pintar } from '../pantallas/todas.js';
import { vivoLiq } from '../interfaz/mezclador.js';
import { luzManual, ponerNoche } from '../interfaz/navegacion.js';
import { leerSeccion, modoPlano, tic, ultimoTic } from '../ritmo.js';
import { simple } from '../vista.js';
import { cam, lienzo, ren, sc } from './base.js';
import { caps, cel, ponTecla, teclas } from './aparatos.js';
import { aH, aM, aS, haz } from './objetos.js';
import { saltan } from './fundir.js';
import { bombita, sol } from './luces.js';
import { reflejar } from './reflejo.js';
import { H, W, encuadrar, luces, medir, ubicar } from './camara.js';
import { apuntar } from './lampara.js';
import { actuar, volcar } from './entrada.js';
import { lanzar, proteger, reventar } from './juegos/clientes.js';
import { disparar, resolver } from './juegos/proyectiles.js';
import { mini3, sacar3 } from './juegos/muebles.js';
import { enchufar } from './juegos/cartuchos.js';
import { arcoiris, festejar } from './juegos/boton.js';
import { jugar } from './juegos/paso.js';
import { zonas } from './mouse.js';

let antes = 0,
  tReloj = 0,
  segundo = -1,
  cuadros = 0,
  tCuadros = 0;
app.visto = false;
const cuadro = t => {
  const real = (t - antes) / 1000 || 0.016,
    dt = Math.min(0.05, real);
  antes = t;
  medir(real);
  const amort = v => (quieto ? 1 : 1 - Math.exp(-v * dt));
  const meta = leerSeccion(),
    ds = meta - app.sAct;
  if (Math.abs(ds) > 0.0004) {
    app.sAct += ds * amort(7);
    app.mover = true;
  } else app.sAct = meta;
  if (Math.abs(app.sAct - estado.seccion) > 0.001) {
    if (estado.seccion < 0.5 !== app.sAct < 0.5) quant.sucia = true;
    estado.seccion = app.sAct;
  }
  document.body.classList.toggle('enzona', app.sAct > 0.5);
  document.body.classList.toggle('conhoja', app.sAct > 0.5 && app.sAct < 5.5);
  ponerNoche(luzManual ?? app.sAct > 5.55);
  if (Math.abs(app.tx - app.px) + Math.abs(app.ty - app.py) > 0.002) {
    app.px += (app.tx - app.px) * amort(4);
    app.py += (app.ty - app.py) * amort(4);
    app.mover = true;
  }
  if (Math.abs(+estado.noche - app.noche) > 0.002) {
    app.noche += (+estado.noche - app.noche) * amort(4);
    app.mover = true;
  } else app.noche = +estado.noche;
  if ((vivoLiq && app.visto) || simple()) return; // el mezclador tapa todo: no gastar GPU
  let sombra = false;
  if (app.acto) {
    actuar(Math.min(0.12, real));
    app.mover = sombra = true;
  }
  if (app.temblor > 0) {
    app.temblor = Math.max(0, app.temblor - dt * 1.5);
    app.mover = true;
  }
  for (const s of saltan)
    if (s.v || s.y || Math.abs(s.g) > 0.001 || Math.abs(s.vg) > 0.001) {
      s.v -= 34 * dt;
      s.y += s.v * dt;
      if (s.y <= 0) {
        s.y = 0;
        s.v = s.v < -1.6 ? -s.v * 0.36 : 0;
      }
      s.vg += (-s.g * 160 - s.vg * 9) * dt;
      s.g += s.vg * dt;
      s.o.position.y = s.y0 + s.y;
      s.o.rotation.z = s.z0 + s.g * 0.25;
      app.mover = sombra = true;
      if (!s.v && !s.y && Math.abs(s.g) < 0.003 && Math.abs(s.vg) < 0.02) {
        s.g = s.vg = 0;
        s.o.rotation.z = s.z0;
      }
    }
  apuntar(dt);
  teclas.forEach((k, i) => {
    if (Math.abs(k.m - k.y) > 0.01) {
      k.y += (k.m - k.y) * amort(34);
      ponTecla(k, i);
      caps.instanceMatrix.needsUpdate = true;
      app.mover = sombra = true;
    }
  });
  if (app.visto) {
    const j = jugar(dt);
    if (j) app.mover = true;
    if (j > 1) sombra = true;
  }
  if (t - ultimoTic > 100) {
    const antesSucia = Object.values(P).some(p => p.sucia);
    tic(t);
    app.mover ||= antesSucia || app.dibujadas;
    app.dibujadas = false;
  }
  if (t - tReloj > 250) {
    tReloj = t;
    const [h, m, s] = horaBA().split(':').map(Number);
    if (s !== segundo) {
      segundo = s;
      aS.rotation.z = (-s * Math.PI) / 30;
      aM.rotation.z = (-(m + s / 60) * Math.PI) / 30;
      aH.rotation.z = (-((h % 12) + m / 60) * Math.PI) / 6;
      if (app.sAct < 0.8 || app.sAct > 4.6) app.mover = true;
    }
  }
  if (app.mover) {
    const ck = cel.position.y;
    ubicar(app.sAct);
    luces();
    if (sombra || ck !== cel.position.y || !app.visto) {
      if (app.noche < 0.98) sol.shadow.needsUpdate = true;
      if (app.noche > 0.02) bombita.shadow.needsUpdate = true;
    }
    cam.updateMatrixWorld();
    ren.info.reset();
    reflejar();
    ren.render(sc, cam);
    app.mover = false;
    app.dibujo3d = true;
    cuadros++;
    if (!app.visto) {
      app.visto = true;
      lienzo.classList.add('listo');
    }
  }
  if (t - tCuadros > 1000) {
    if (app.rayos)
      $('#datos').textContent =
        `${ren.info.render.triangles.toLocaleString('es-AR')} triángulos, ${ren.info.render.calls} draw calls, ${Math.round((cuadros * 1000) / (t - tCuadros))} cuadros/s`;
    cuadros = 0;
    tCuadros = t;
  }
};
// compilar y subir a la placa todo de antemano, mientras se mezcla el color: así nada se traba la primera vez que aparece
const calentar = () => {
  const ocultos = [];
  sc.traverse(o => {
    if (!o.visible && !zonas.includes(o)) {
      ocultos.push(o);
      o.visible = true;
    }
  });
  Object.values(P).forEach(p => {
    pintar(p);
    ren.initTexture(p.tex);
  });
  ubicar(0);
  cam.updateMatrixWorld();
  luces();
  haz.visible = true;
  sol.shadow.needsUpdate = bombita.shadow.needsUpdate = true;
  const mueble = mini3('mesa');
  mueble.o.scale.setScalar(0.001);
  reflejar();
  ren.render(sc, cam);
  sc.remove(mueble.o);
  ocultos.forEach(o => (o.visible = false));
  app.visto = true;
  lienzo.classList.add('listo');
};
calentar();
// medidor: mueve la cámara cinco segundos y cuenta cuadros de verdad
// medidor: mueve la cámara cinco segundos y cuenta cuadros de verdad
const medidor = () =>
  new Promise(listo => {
    const ts = [];
    let a = performance.now(),
      n = 0;
    const paso = t => {
      ts.push(t - a);
      a = t;
      app.px = Math.sin(n++ / 30);
      app.mover = true;
      if (n < 300 && ts.reduce((x, y) => x + y, 0) < 6000) requestAnimationFrame(paso);
      else {
        const o = ts.slice(3).sort((x, y) => x - y),
          pr = o.reduce((x, y) => x + y, 0) / o.length;
        listo({
          fps: Math.round(1000 / pr),
          peor: Math.round(1000 / o[Math.floor(o.length * 0.99)]),
          nivel: app.nivel,
          pixeles: Math.round((W * H * ren.getPixelRatio() ** 2) / 1e5) / 10,
          dibujos: ren.info.render.calls,
          triangulos: ren.info.render.triangles
        });
      }
    };
    requestAnimationFrame(paso);
  });
if (!globalThis.__prueba) ren.setAnimationLoop(cuadro);
lienzo.addEventListener('webglcontextlost', () => {
  ren.setAnimationLoop(null);
  modoPlano('se perdió el contexto WebGL');
});
export const escenaLista = {
  cuadro,
  ren,
  sc,
  cam,
  volcar,
  medidor,
  despertar: () => {
    encuadrar();
    app.mover = true;
  },
  lanzar,
  reventar,
  proteger,
  disparar,
  resolver,
  sacar: sacar3,
  enchufar,
  festejar,
  arcoiris,
  get acto() {
    return app.acto;
  },
  forzar: s => {
    app.sAct = s;
    app.mover = true;
  }
};
