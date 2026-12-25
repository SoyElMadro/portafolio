import * as THREE from 'three';
import { app } from '../app.js';
import { lim, quieto, suave } from '../comun.js';
import { aHex } from '../color.js';
import { suena } from '../interfaz/sonido.js';
import { mostrarTodo } from '../interfaz/mezclador.js';
import { M, V, cam, ola, pintados, sc } from './base.js';
import { pantallas } from './aparatos.js';
import { saltan, saltar } from './fundir.js';
import { bombita, sol } from './luces.js';
import { ubicar } from './camara.js';
import { fondo } from './rayosx.js';

// el acto: cae la gota, salpica, la ola pinta todo y se prenden las pantallas
const pintura = new THREE.MeshPhysicalMaterial({
  roughness: 0.12,
  clearcoat: 1
});
export const gota = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), pintura);
gota.castShadow = true;
gota.visible = false;
sc.add(gota);
export const NG = 260,
  salpica = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 12, 8),
    new THREE.MeshPhysicalMaterial({
      color: '#fff',
      roughness: 0.14,
      clearcoat: 1
    }),
    NG
  );
salpica.castShadow = true;
salpica.visible = false;
salpica.frustumCulled = false;
sc.add(salpica);
export const chispas = Array(NG).fill(null);
const desde = V(0, 0, 0),
  fondoViejo = new THREE.Color('#e8e4e0'),
  fondoNuevo = new THREE.Color(),
  encender = (o, v) => o.material.color.setScalar(v);
export const volcar = nueva => {
  const I = ola.uCentro.value;
  pintados.forEach(m =>
    m.userData.viejo.value.copy(
      nueva ? new THREE.Color(m === M.pared ? '#d9d5d1' : '#efebe7') : m.userData.actual || m.color
    )
  );
  fondoViejo.copy(nueva ? new THREE.Color('#dedad6') : fondo);
  app.pintarEscena();
  fondoNuevo.copy(fondo);
  pintura.color.set(aHex(app.base));
  if (quieto) {
    pantallas.forEach(o => encender(o, 1));
    app.mover = true;
    sol.shadow.needsUpdate = bombita.shadow.needsUpdate = true;
    mostrarTodo();
    return;
  }
  const tapado = document.body.classList.contains('eligiendo');
  app.acto = {
    t: 0,
    nueva,
    cam: tapado && app.sAct < 0.5,
    k: tapado ? 2.1 : 0.9,
    cayo: false,
    abrio: !tapado
  };
  ola.uRadio.value = 0;
  fondo.copy(fondoViejo);
  if (nueva) pantallas.forEach(o => encender(o, 0));
  saltan.forEach(s => (s.listo = false));
  pantallas.forEach(o => (o.userData.t = -1));
  if (!app.acto.abrio) app.tipeo = -999;
  ubicar(app.sAct);
  cam.updateMatrixWorld();
  if (tapado) desde.set(0, 0, -2.2).applyMatrix4(cam.matrixWorld);
  else desde.set(I.x + 1.5, 13, I.z + 1);
  gota.visible = true;
  app.mover = true;
  suena('cae');
};
const CAE = 0.8;
export const m4 = new THREE.Matrix4();
export const q0 = new THREE.Quaternion();
export const pG = V(0, 0, 0);
export const eG = V(1, 1, 1);
export const actuar = dt => {
  const a = app.acto,
    I = ola.uCentro.value;
  a.t += dt;
  const u = a.t / CAE;
  if (u < 1) {
    const e = u * u;
    gota.position.lerpVectors(desde, I, e);
    gota.position.y += Math.sin(u * Math.PI) * 1.2;
    const k = a.k + (0.62 - a.k) * Math.sqrt(u);
    gota.scale.set(k * (1 - 0.22 * e), k * (1 + 0.4 * e), k * (1 - 0.22 * e));
    return;
  }
  const w = a.t - CAE;
  if (!a.cayo) {
    a.cayo = true;
    app.temblor = 0.7;
    suena('splash');
    app.estallar(V(I.x, 0.15, I.z), aHex(app.base), 150, 9);
  }
  const pl = lim(w / 0.16);
  gota.visible = pl < 1;
  gota.position.set(I.x, 0.3 * (1 - pl), I.z);
  gota.scale.set(0.6 + pl * 1.6, 0.55 * (1 - pl) + 0.01, 0.6 + pl * 1.6);
  const R = (ola.uRadio.value = 2.4 + 11 * w + 9 * w * w);
  fondo.lerpColors(fondoViejo, fondoNuevo, suave(lim((w - 0.5) / 0.9)));
  for (const s of saltan)
    if (!s.listo && R > s.o.position.distanceTo(I) + 1.2) {
      s.listo = true;
      saltar(s, 5.4 - Math.min(2.4, s.o.position.distanceTo(I) * 0.25));
    }
  for (const o of pantallas) {
    if (o.userData.t < 0 && R > o.getWorldPosition(pG).distanceTo(I) + 2.6) o.userData.t = 0;
    if (o.userData.t >= 0 && a.nueva) {
      const t = (o.userData.t += dt);
      encender(o, t < 0.06 ? 1.6 : t < 0.13 ? 0.15 : t < 0.18 ? 1.2 : t < 0.24 ? 0.4 : 1);
    }
  }
  if (!a.abrio && w > 1.4) {
    a.abrio = true;
    mostrarTodo();
  }
  if (w > 2.6) {
    app.acto = null;
    ola.uRadio.value = 999;
    gota.visible = false;
    pantallas.forEach(o => encender(o, 1));
  }
};
