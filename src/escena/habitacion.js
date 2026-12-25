import * as THREE from 'three';
import { M, caja3, cil, pon, sc } from './base.js';

// habitación y mesa
pon(new THREE.PlaneGeometry(600, 90), M.pared, 0, 10, -4, sc, false);
const piso = pon(new THREE.PlaneGeometry(600, 60), M.pared, 0, -7.4, 20, sc, false);
piso.rotation.x = -Math.PI / 2;
export const abajo = [piso];
abajo.push(caja3(20, 0.4, 8, 0.12, M.mesa, 0, -0.2, 0));
for (const x of [-9.2, 9.2]) for (const z of [-3.2, 3.2]) abajo.push(cil(0.22, 0.16, 7, M.hondo, x, -3.9, z));
abajo.push(caja3(17.6, 1, 0.3, 0.06, M.hondo, 0, -0.9, 3.2));
// sombra de contacto: una mancha suave bajo cada objeto
// sombra de contacto: una mancha suave bajo cada objeto
const mc = document.createElement('canvas');
mc.width = mc.height = 128;
const mg = mc.getContext('2d'),
  gr = mg.createRadialGradient(64, 64, 4, 64, 64, 64);
gr.addColorStop(0, 'rgba(255,255,255,.75)');
gr.addColorStop(0.55, 'rgba(255,255,255,.35)');
gr.addColorStop(1, 'rgba(255,255,255,0)');
mg.fillStyle = gr;
mg.fillRect(0, 0, 128, 128);
const manchaTex = new THREE.CanvasTexture(mc);
export const manchas = [];
export const mancha = (x, z, w, d, ry = 0) => {
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: manchaTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2
    })
  );
  o.position.set(x, 0.012, z);
  o.rotation.set(-Math.PI / 2, 0, ry);
  sc.add(o);
  manchas.push(o);
};
