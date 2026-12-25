import * as THREE from 'three';
import { quant } from '../../pantallas/monitor.js';
import { panel } from '../../juegos/esquivar.js';
import { haz } from '../objetos.js';
import { saltan } from '../fundir.js';
import { gota, salpica } from '../entrada.js';

// ═══ Juegos en 3D ═══
export const nada = () => {};
const GRAV = 24;
export const tmp = new THREE.Object3D();
export const colT = new THREE.Color();
export const PALETA = ['#ffffff', '#ffd45e', '#ff8a7a', '#8fe0b4', '#a9e2ff', '#c9a8ff'];
export const saltoDe = o => saltan.find(s => s.o === o),
  monQ = quant.malla.parent,
  monP = panel.malla.parent;
export const brilla = (m, k) => {
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*${k.toFixed(2)};`
    );
  };
  m.customProgramCacheKey = () => 'brilla' + k;
  return m;
};
for (const o of [gota, salpica, haz]) o.raycast = nada;
// un cuerpo que cae, rebota en la mesa y puede irse por el borde
// un cuerpo que cae, rebota en la mesa y puede irse por el borde
export const caer = (b, dt, r) => {
  b.v.y -= GRAV * dt;
  b.p.addScaledVector(b.v, dt);
  const mesa = Math.abs(b.p.x) < 10.1 && b.p.z < 4.1;
  if (b.p.z < -3.7) {
    b.p.z = -3.7;
    b.v.z *= -0.5;
  }
  if (mesa && b.p.y < r && b.p.y > r - 1.2) {
    b.p.y = r;
    b.v.y = b.v.y < -1.4 ? -b.v.y * 0.4 : 0;
    const f = Math.exp(-5 * dt) * (b.v.y ? 0.86 : 1);
    b.v.x *= f;
    b.v.z *= f;
    b.toco = true;
    return true;
  }
  return false;
};
