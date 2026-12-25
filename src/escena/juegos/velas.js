import * as THREE from 'three';
import { app } from '../../app.js';
import { C, lim, suave } from '../../comun.js';
import { mat } from '../base.js';
import { m4 } from '../entrada.js';
import { brilla, colT, monQ, nada, tmp } from './fisica.js';

// ── quantlab: las velas salen del monitor
const NVe = 52;
export const cuerpos = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), brilla(mat('#fff', 0.3), 0.55), NVe);
export const mechas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), brilla(mat('#fff', 0.4), 0.45), NVe);
app.k3 = 0;
for (const m of [cuerpos, mechas]) {
  m.raycast = nada;
  m.visible = false;
  m.frustumCulled = false;
  for (let i = 0; i < NVe; i++) m.setColorAt(i, colT.set('#fff'));
  monQ.add(m);
}
export const ponerVelas = () => {
  const n = app.velas3.length;
  for (let i = 0; i < NVe; i++) {
    const v = app.velas3[n - NVe + i];
    if (!v) {
      m4.makeScale(0, 0, 0);
      cuerpos.setMatrixAt(i, m4);
      mechas.setMatrixAt(i, m4);
      continue;
    }
    const [x, y, w, h, yh, yl, su] = v,
      kk = suave(lim(app.k3 * 2 - i / NVe)),
      ult = i === NVe - 1,
      z = 0.03 + (ult ? 1.15 : 0.3 + (0.45 * i) / NVe) * kk;
    tmp.rotation.set(0, 0, 0);
    tmp.position.set((x / 1280 - 0.5) * 6.8, (0.5 - y / 720) * 3.825, 0.108 + z / 2);
    tmp.scale.set((w / 1280) * 6.8, (h / 720) * 3.825, z);
    tmp.updateMatrix();
    cuerpos.setMatrixAt(i, tmp.matrix);
    tmp.position.y = (0.5 - (yh + yl) / 1440) * 3.825;
    tmp.scale.set(0.018, Math.max(0.02, ((yl - yh) / 720) * 3.825), z * 0.5);
    tmp.updateMatrix();
    mechas.setMatrixAt(i, tmp.matrix);
    colT.set(su ? C.sube : C.rojo);
    cuerpos.setColorAt(i, colT);
    mechas.setColorAt(i, colT);
  }
  for (const m of [cuerpos, mechas]) {
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  }
};
