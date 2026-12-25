import * as THREE from 'three';
import { app } from '../app.js';
import { quieto } from '../comun.js';
import { V } from './base.js';
import { cab } from './objetos.js';
import { bombita } from './luces.js';

// la lámpara mira hacia donde apunta el mouse
const apunta = V(-4.3, 0, 0.6);
export const quiere = apunta.clone();
const dir = V(0, -1, 0);
const qL = new THREE.Quaternion();
export const hA = V(0, 0, 0);
export const suelo = new THREE.Plane(V(0, 1, 0), 0);
export const apuntar = dt => {
  if (apunta.distanceToSquared(quiere) < 0.0004 && !app.acto) return;
  apunta.lerp(quiere, quieto ? 1 : 1 - Math.exp(-6 * dt));
  cab.getWorldPosition(hA);
  dir.copy(apunta).sub(hA).normalize();
  qL.setFromUnitVectors(V(0, -1, 0), dir);
  cab.quaternion.copy(qL);
  bombita.position.copy(hA).addScaledVector(dir, 0.75);
  bombita.target.position.copy(apunta);
  if (app.noche > 0.02) bombita.shadow.needsUpdate = true;
  app.mover = true;
};
