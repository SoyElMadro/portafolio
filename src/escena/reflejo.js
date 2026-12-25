import * as THREE from 'three';
import { app } from '../app.js';
import { V, cam, chico, reflejo, ren, sc } from './base.js';
import { abajo, manchas } from './habitacion.js';
import { haz } from './objetos.js';

// reflejo de la mesa laqueada: la escena vista desde abajo, a media resolución
export const espejo =
  !chico() &&
  new THREE.WebGLRenderTarget(16, 16, {
    type: THREE.HalfFloatType,
    samples: 0
  });
const virt = new THREE.PerspectiveCamera();
const vP = V(0, 0, 0);
const vL = V(0, 0, 0);
const vQ = new THREE.Matrix4();
export const reflejar = () => {
  if (!espejo || app.nivel > 1 || app.rayos || cam.position.y < 0.1) {
    reflejo.uEspK.value = 0;
    return;
  }
  vP.setFromMatrixPosition(cam.matrixWorld);
  vQ.extractRotation(cam.matrixWorld);
  vL.set(0, 0, -1).applyMatrix4(vQ).add(vP);
  vL.y *= -1;
  virt.position.set(vP.x, -vP.y, vP.z);
  virt.up.set(0, 1, 0).applyMatrix4(vQ);
  virt.up.y *= -1;
  virt.lookAt(vL);
  virt.updateMatrixWorld();
  virt.projectionMatrix.copy(cam.projectionMatrix);
  virt.projectionMatrix.elements[8] *= -1;
  virt.projectionMatrixInverse.copy(virt.projectionMatrix).invert();
  reflejo.uEspM.value
    .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    .multiply(virt.projectionMatrix)
    .multiply(virt.matrixWorldInverse);
  const ocultos = [...abajo, ...manchas, haz];
  const antes = ocultos.map(o => o.visible);
  ocultos.forEach(o => (o.visible = false));
  reflejo.uEspK.value = 0;
  ren.setRenderTarget(espejo);
  ren.clear();
  ren.render(sc, virt);
  ren.setRenderTarget(null);
  ocultos.forEach((o, i) => (o.visible = antes[i]));
  reflejo.uEsp.value = espejo.texture;
  reflejo.uEspK.value = 1;
};
