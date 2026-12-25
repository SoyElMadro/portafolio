import * as THREE from 'three';
import { app } from '../../app.js';
import { lim, suave } from '../../comun.js';
import { suena } from '../../interfaz/sonido.js';
import { VIDRIERA } from '../../juegos/cartuchos.js';
import { M, V, caja3, mat, pon, sc } from '../base.js';
import { saltar } from '../fundir.js';
import { brilla, monQ, saltoDe } from './fisica.js';

// ── Cartuchos
export const etiqueta = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
export const carts = VIDRIERA.map((v, i) => {
  const g = new THREE.Group(),
    m = brilla(mat(v.c, 0.4), 0.12);
  caja3(1.02, 1.2, 0.2, 0.07, m, 0, 0.6, 0, g);
  caja3(0.7, 0.1, 0.24, 0.03, M.negro, 0, 0.05, 0, g);
  const t = etiqueta(340, 340, c => {
    c.fillStyle = v.t;
    c.fillRect(0, 0, 340, 340);
    c.fillStyle = v.c;
    c.fillRect(0, 0, 340, 200);
    c.fillStyle = v.t;
    c.globalAlpha = 0.9;
    [
      () => {
        for (let k = 0; k < 3; k++) c.fillRect(46 + k * 88, 40 + k * 22, 72, 120 - k * 22);
      },
      () => {
        for (let k = 0; k < 4; k++) c.fillRect(46, 34 + k * 36, 250 - k * 54, 24);
      },
      () => {
        for (let k = 0; k < 5; k++) {
          c.beginPath();
          c.arc(60 + k * 55, 100 + (k % 2) * 28 - 14, 23, 0, 7);
          c.fill();
        }
      },
      () => {
        c.font = '700 130px "JetBrains Mono"';
        c.textAlign = 'center';
        c.fillText('{ }', 170, 146);
      }
    ][i]();
    c.globalAlpha = 1;
    c.fillStyle = v.c;
    c.textAlign = 'center';
    c.font = '900 62px "Darker Grotesque"';
    const p = v.n.split(' ');
    p.length > 1 ? (c.fillText(p[0], 170, 256), c.fillText(p[1], 170, 310)) : c.fillText(v.n, 170, 288, 316);
  });
  pon(
    new THREE.PlaneGeometry(0.84, 0.84),
    new THREE.MeshStandardMaterial({
      map: t,
      roughness: 0.5
    }),
    0,
    0.7,
    0.102,
    g,
    false
  );
  const o = {
    g,
    i,
    casa: V(1.7 + i * 1.3, 0, 3.15),
    t: -1,
    dir: 0,
    fn: null
  };
  g.position.copy(o.casa);
  g.rotation.y = 0.3;
  g.scale.setScalar(0.0001);
  g.traverse(x => (x.userData.cartucho = i));
  g.visible = false;
  sc.add(g);
  return o;
});
let k5 = 0,
  puesto = null;
const ranura = V(0, 5.5, -1.72);
export const enchufar = (i, fn) => {
  if (puesto) {
    puesto.dir = -1;
    puesto.t = 1;
    puesto.dentro = false;
  }
  puesto = carts[i];
  puesto.dir = 1;
  puesto.t = 0;
  puesto.fn = fn;
  suena('cae');
};
export const moverCarts = dt => {
  const ob = Math.abs(app.sAct - 5) < 0.6 ? 1 : 0,
    va = Math.abs(ob - k5) > 0.001;
  if (va) k5 += (ob - k5) * (1 - Math.exp(-9 * dt));
  let vivo = va;
  carts.forEach((c, i) => {
    if (c.dir) {
      vivo = true;
      c.t = lim(c.t + (c.dir * dt) / 0.85);
      const u = suave(lim(c.t / 0.72)),
        b = lim((c.t - 0.72) / 0.28);
      c.g.position.lerpVectors(c.casa, ranura, u);
      c.g.position.y += Math.sin(u * Math.PI) * 1.8 - b * 1.3;
      c.g.rotation.set(0, 0.3 + (6.283 - 0.3) * u, 0);
      if (c.t >= 1 && c.dir > 0) {
        c.dir = 0;
        c.dentro = true;
        c.fn();
        saltar(saltoDe(monQ), 3.4);
        app.estallar(V(0, 5.1, -1.6), VIDRIERA[i].c, 34, 6);
      } else if (c.t <= 0 && c.dir < 0) {
        c.dir = 0;
        saltarC = i;
      }
    }
    const e = suave(lim(k5 * 1.5 - i * 0.12));
    c.g.visible = !c.dentro && e > 0.001;
    c.g.scale.setScalar(Math.max(0.0001, e));
  });
  return vivo;
};
let saltarC = -1;
