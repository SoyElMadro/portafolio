import * as THREE from 'three';
import { chico, sc } from './base.js';

// luces
export const sol = new THREE.DirectionalLight('#fff4ea', 3);
sol.position.set(-9, 15, 12);
sol.castShadow = true;
sol.shadow.mapSize.setScalar(chico() ? 1024 : 2048);
Object.assign(sol.shadow.camera, {
  left: -13,
  right: 13,
  top: 12,
  bottom: -9,
  near: 2,
  far: 45
});
sol.shadow.radius = 5;
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.025;
sc.add(sol);
export const bombita = new THREE.SpotLight('#ffe0ad', 0, 18, 0.62, 0.8, 1.5);
bombita.position.set(-4.8, 5.2, -1);
bombita.target.position.set(-4.3, 0, 0.6);
bombita.castShadow = true;
bombita.shadow.mapSize.setScalar(chico() ? 512 : 1024);
bombita.shadow.radius = 4;
bombita.shadow.bias = -0.002;
sol.shadow.autoUpdate = bombita.shadow.autoUpdate = false;
sc.add(bombita, bombita.target);
export const brillo = [
  [0, 3, 0.2, '#ffc9bd'],
  [-4.7, 1.6, 1.5, '#a9e2ff'],
  [4.9, 3.2, 0.6, '#ffd9d0']
].map(([x, y, z, c]) => {
  const l = new THREE.PointLight(c, 0, 14, 1.7);
  l.position.set(x, y, z);
  sc.add(l);
  return l;
});
