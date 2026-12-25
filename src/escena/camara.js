import * as THREE from 'three';
import { app } from '../app.js';
import { $, lim, suave } from '../comun.js';
import { quant } from '../pantallas/monitor.js';
import { terminal } from '../juegos/turnero.js';
import { panel } from '../juegos/esquivar.js';
import { leerSeccion } from '../ritmo.js';
import { V, cam, chico, ola, ren, sc } from './base.js';
import { manchas } from './habitacion.js';
import { cel, celA, celB } from './aparatos.js';
import { foco, haz } from './objetos.js';
import { bombita, brillo, sol } from './luces.js';
import { espejo } from './reflejo.js';

// ── cámara: cada sección mira algo y lo encuadra en el espacio libre
const centro = o => {
  const c = V(0, 0, 0),
    q = new THREE.Quaternion();
  o.updateWorldMatrix(true, false);
  o.getWorldPosition(c);
  o.getWorldQuaternion(q);
  return {
    c,
    n: V(0, 0, 1).applyQuaternion(q)
  };
};
// si la placa no llega, baja la calidad de a un escalón: resolución, reflejo, resolución
app.nivel = 0;
let lento = 0;
app.dibujo3d = false;
const techo = () => Math.min(devicePixelRatio, 2, Math.sqrt((chico() ? 1.25e6 : 2.6e6) / (innerWidth * innerHeight)));
export const medir = real => {
  if (!app.dibujo3d || globalThis.__prueba || real > 1) {
    app.dibujo3d = false;
    return;
  }
  app.dibujo3d = false;
  lento = lim(lento + (real > 0.03 ? 1 : -0.5), 0, 40);
  if (lento > 14 && app.nivel < 3) {
    app.nivel++;
    lento = 0;
    encuadrar();
  }
};
export let W;
export let H;
let poses = [];
export const encuadrar = () => {
  W = innerWidth;
  H = innerHeight;
  const m = chico();
  ren.setPixelRatio(app.nivel === 0 ? techo() : app.nivel < 3 ? techo() * 0.8 : techo() * 0.6);
  ren.setSize(W, H, false);
  if (espejo) espejo.setSize(Math.round(W * 0.5), Math.round(H * 0.5));
  cam.aspect = W / H;
  const tg = 2 * Math.tan((cam.fov * Math.PI) / 360);
  const pose = (c, dir, w, h, [x0, y0, x1, y1]) => {
    const d = Math.max((h * H) / (tg * (y1 - y0)), (w * H) / (tg * (x1 - x0)));
    return {
      p: c.clone().addScaledVector(dir.clone().normalize(), d),
      c: c.clone(),
      ox: W / 2 - (x0 + x1) / 2,
      oy: H / 2 - (y0 + y1) / 2
    };
  };
  const hoja = m ? 0 : Math.min(410, W * 0.5) + Math.max(16, Math.min(48, W * 0.04)),
    libre = m ? [14, 112, W - 14, H * 0.43 - 6] : [hoja + 40, 70, W - 40, H - 80];
  const q = centro(quant.malla),
    t = centro(terminal.malla),
    a = centro(panel.malla);
  const inc = (n, x, y) => n.clone().add(V(x, y, 0));
  const titulo = $('#inicio>div').offsetHeight;
  poses = [
    pose(V(m ? 0.2 : 0, 2.35, 0), V(0.1, 0.24, 1), m ? 12.4 : 19.6, m ? 6.6 : 7.4, [
      m ? 0 : W * 0.04,
      Math.min(titulo + 6, H * 0.56),
      m ? W : W * 0.96,
      H - (m ? 60 : 18)
    ]),
    pose(q.c.clone().add(V(0, 0, 0.3)), inc(q.n, 0.34, 0.13), 7.5, 4.5, libre),
    pose(t.c.clone().add(V(-1.25, 0.25, -0.6)), inc(t.n, -0.12, 0.16), 6.8, 4.7, libre),
    pose(a.c, inc(a.n, 0.06, 0.03), 3.6, 5.75, libre),
    pose(V(6.35, 1.45, 2.4), V(0.06, 0.24, 1), 4.6, 3.35, libre),
    pose(V(1.6, 2.35, 0), V(0.22, 0.2, 1), 10.6, 6.1, libre),
    pose(
      V(m ? 0.3 : 0, 2.7, 0),
      V(-0.42, 0.34, 1),
      m ? 12 : 19,
      m ? 7 : 8.6,
      m ? [0, H * 0.7, W, H - 4] : [W * 0.42, H * 0.22, W * 1.02, H - 14]
    )
  ];
  cam.updateProjectionMatrix();
  app.mover = true;
};
app.acto = null;
app.temblor = 0;
app.mover = true;
app.sAct = leerSeccion();
app.noche = 0;
let luzDe = 0;
app.px = 0;
app.py = 0;
app.tx = 0;
app.ty = 0;
app.rayos = false;
const A = V(0, 0, 0),
  B = V(0, 0, 0);
export const ubicar = s => {
  const i = Math.min(poses.length - 2, Math.floor(s)),
    f = suave(s - i),
    a = poses[i],
    b = poses[i + 1],
    arco = Math.sin(f * Math.PI);
  A.lerpVectors(a.p, b.p, f);
  B.lerpVectors(a.c, b.c, f);
  A.z += arco * 2.2;
  A.y += arco * 0.9;
  const cerca = A.distanceTo(B);
  A.x += app.px * cerca * 0.05;
  A.y -= app.py * cerca * 0.025;
  if (A.y < 0.35) A.y = 0.35;
  let ox = a.ox + (b.ox - a.ox) * f,
    oy = a.oy + (b.oy - a.oy) * f;
  if (app.acto && app.acto.cam) {
    // caída: arranca cerca de la mesa y retrocede hasta la portada
    const e = 1 - suave(lim((app.acto.t - 0.8) / 1.75)),
      I = ola.uCentro.value;
    A.lerp(V(I.x + (A.x - I.x) * 0.5 + 1.6, I.y + A.y * 0.5 + 3.4, I.z + (A.z - I.z) * 0.5), e);
    B.lerp(V(I.x, 0.9, I.z), e);
    ox *= 1 - e;
    oy *= 1 - e;
  }
  if (app.temblor > 0.001) {
    A.x += Math.sin(app.temblor * 91) * app.temblor * 0.22;
    A.y += Math.cos(app.temblor * 77) * app.temblor * 0.22;
  }
  cam.position.copy(A);
  cam.lookAt(B);
  cam.setViewOffset(W, H, ox, oy, W, H);
  const k = suave(lim(1 - Math.abs(s - 4) * 1.6));
  cel.position.lerpVectors(celA.p, celB.p, k);
  cel.rotation.set(celA.r.x * (1 - k) - app.celEmp * 0.5, celA.r.y + (celB.r.y - celA.r.y) * k, 0);
  return k;
};
export const luces = () => {
  const n = app.noche,
    foco2 = suave(lim(Math.min(app.sAct, 4.9 - app.sAct) * 1.5)) * 0.5;
  if (!app.rayos) sc.backgroundIntensity = 1 - n * 0.85;
  else sc.backgroundIntensity = 1;
  sol.intensity = 2.45 * (1 - n) * (1 - foco2) + 0.04 * n;
  sc.environmentIntensity = 0.55 * (1 - n) * (1 - foco2 * 0.75) + 0.04 * n;
  bombita.intensity = 190 * n;
  brillo.forEach(l => (l.intensity = 15 * n + 7 * foco2 * (1 - n)));
  haz.visible = n > 0.02 && !app.rayos;
  haz.material.uniforms.k.value = n;
  foco.material.color.set(n > 0.5 ? '#fff1d6' : '#f4e3c8');
  manchas.forEach(o => (o.material.opacity = 1 - n * 0.3));
};
