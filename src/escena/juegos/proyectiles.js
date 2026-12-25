import * as THREE from 'three';
import { app } from '../../app.js';
import { C, lim } from '../../comun.js';
import { suena } from '../../interfaz/sonido.js';
import { panel, pelea } from '../../juegos/esquivar.js';
import { V, cam, sc } from '../base.js';
import { saltar } from '../fundir.js';
import { monP, nada, saltoDe } from './fisica.js';
import { adel, der, ejes } from './clientes.js';

// ── Companion: proyectiles que salen del monitor
const bala = new THREE.Group(),
  mGolpe = new THREE.MeshStandardMaterial({
    roughness: 0.2,
    emissiveIntensity: 0.7
  }),
  mHacha = new THREE.MeshStandardMaterial({
    roughness: 0.3,
    metalness: 0.2,
    emissiveIntensity: 0.7
  });
const bGolpe = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), mGolpe),
  bHacha = new THREE.Group();
{
  const f = new THREE.Shape();
  f.moveTo(0.08, -0.3);
  f.quadraticCurveTo(0.6, -0.62, 0.72, 0);
  f.quadraticCurveTo(0.6, 0.62, 0.08, 0.3);
  f.lineTo(0.08, -0.3);
  const hoja = new THREE.ExtrudeGeometry(f, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 2
  });
  for (const r of [0, Math.PI]) {
    const o = new THREE.Mesh(hoja, mHacha);
    o.rotation.z = r;
    o.position.z = -0.05;
    o.castShadow = true;
    bHacha.add(o);
  }
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.7, 16), mHacha);
  bHacha.add(p);
}
bGolpe.castShadow = true;
bala.add(bGolpe, bHacha);
bala.visible = false;
bala.traverse(o => (o.raycast = nada));
sc.add(bala);
const bA = V(0, 0, 0),
  bB = V(0, 0, 0),
  bI = V(0, 0, 0);
let vuelve = -1,
  sigue = -1;
export const disparar = (tipo, con) => {
  panel.malla.getWorldPosition(bA);
  bB.copy(bA).sub(cam.position).normalize().multiplyScalar(3.4).add(cam.position);
  bala.visible = true;
  vuelve = sigue = -1;
  const h = con && tipo === 'hacha';
  bGolpe.visible = !h;
  bHacha.visible = h;
  for (const m of [mGolpe, mHacha]) {
    m.color.set(h ? '#ff3b2f' : con ? C.hielo : '#ffffff');
    m.emissive.copy(m.color);
    m.emissiveIntensity = con ? 0.6 : 0.25;
  }
  saltar(saltoDe(monP), 1.6);
};
export const resolver = (tipo, cub) => {
  if (tipo === 'nada') {
    bala.visible = false;
    return;
  }
  bI.copy(bala.position);
  if (tipo === 'golpe' && cub) {
    vuelve = 0;
    app.estallar(bB, C.hielo, 16, 4);
  } else if (tipo === 'hacha' && !cub) sigue = 0;
  else {
    bala.visible = false;
    app.estallar(bB, '#ff4a38', 34, 6);
    app.temblor = 0.8;
  }
};
export const moverBala = dt => {
  if (!bala.visible) return false;
  bala.rotation.z += dt * 13;
  bala.rotation.x += dt * (bHacha.visible ? 0 : 5);
  if (vuelve >= 0) {
    vuelve += dt / 0.3;
    bala.position.lerpVectors(bI, bA, lim(vuelve));
    if (vuelve >= 1) {
      bala.visible = false;
      app.estallar(bA, C.hielo, 30, 6);
      saltar(saltoDe(monP), 4.5);
      suena('rebote');
    }
  } else if (sigue >= 0) {
    sigue += dt / 0.22;
    ejes();
    bala.position
      .copy(bI)
      .addScaledVector(der, sigue * 3)
      .addScaledVector(adel, -sigue * 1.5);
    if (sigue >= 1) bala.visible = false;
  } else {
    const u = lim(pelea.u),
      e = u * u * (0.35 + 0.65 * u);
    bala.position.lerpVectors(bA, bB, e);
    bala.position.y += Math.sin(u * Math.PI) * 0.35;
  }
  return true;
};
