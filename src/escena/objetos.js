import * as THREE from 'three';
import { M, V, cil, pon, sc, tubo } from './base.js';
import { mancha } from './habitacion.js';

// mate, bombilla y termo
const perfil = [
  [0, 0],
  [0.3, 0],
  [0.42, 0.08],
  [0.56, 0.36],
  [0.55, 0.64],
  [0.42, 0.9],
  [0.4, 1],
  [0.35, 1],
  [0.35, 0.86],
  [0, 0.86]
].map(p => new THREE.Vector2(...p));
export const mate = new THREE.Group();
mate.position.set(-3.45, 0, 2.2);
sc.add(mate);
pon(
  new THREE.LatheGeometry(new THREE.SplineCurve(perfil.slice(0, 7)).getPoints(40).concat(perfil.slice(7)), 64),
  M.esmalte,
  0,
  0,
  0,
  mate
);
const virola = pon(new THREE.TorusGeometry(0.385, 0.035, 16, 64), M.acero, 0, 1, 0, mate);
virola.rotation.x = Math.PI / 2;
cil(0.35, 0.35, 0.04, M.yerba, 0, 0.9, 0, mate);
tubo([V(-0.08, 0.7, 0.05), V(0.12, 1.2, 0.02), V(0.32, 1.66, -0.02), V(0.56, 1.86, -0.04)], 0.032, M.acero, mate);
mancha(-3.45, 2.2, 1.5, 1.5);
export const ter = new THREE.Group();
ter.position.set(8.7, 0, -1.7);
sc.add(ter);
cil(0.55, 0.55, 2.5, M.acero, 0, 1.3, 0, ter, 64);
cil(0.57, 0.57, 0.12, M.hondo, 0, 0.06, 0, ter, 64);
cil(0.34, 0.55, 0.35, M.acero, 0, 2.72, 0, ter, 64);
cil(0.33, 0.33, 0.6, M.hielo, 0, 3.15, 0, ter, 64);
mancha(8.7, -1.7, 1.9, 1.9);

// lámpara (se toca y apaga la luz)
// lámpara (se toca y apaga la luz)
export const lam = new THREE.Group();
lam.position.set(-4.35, 0, -2.6);
sc.add(lam);
cil(0.62, 0.68, 0.14, M.hielo, 0, 0.07, 0, lam, 64);
mancha(-4.35, -2.6, 2, 2);
const brazo = (a, b) => {
  const o = cil(0.06, 0.06, a.distanceTo(b), M.hielo, 0, 0, 0, lam, 16);
  o.position.copy(a).lerp(b, 0.5);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
};
const j0 = V(0, 0.1, 0),
  j1 = V(-1, 3.2, 0),
  j2 = V(-0.45, 5.6, 1.5);
brazo(j0, j1);
brazo(j1, j2);
for (const j of [j1, j2]) pon(new THREE.SphereGeometry(0.12, 24, 16), M.hielo, j.x, j.y, j.z, lam);
export const cab = new THREE.Group();
cab.position.copy(j2);
cab.rotation.set(0.35, 0, 0.12);
lam.add(cab);
pon(new THREE.CylinderGeometry(0.24, 0.8, 0.85, 64, 1, true), M.esmalte, 0, -0.3, 0, cab);
cil(0.24, 0.24, 0.06, M.hielo, 0, 0.13, 0, cab);
export const foco = pon(
  new THREE.SphereGeometry(0.26, 32, 20),
  new THREE.MeshBasicMaterial({
    color: '#fff1d6',
    toneMapped: false
  }),
  0,
  -0.42,
  0,
  cab,
  false
);
lam.traverse(o => (o.userData.lampara = true));

// haz de luz de la lámpara, se ve de noche
// haz de luz de la lámpara, se ve de noche
export const haz = new THREE.Mesh(
  new THREE.CylinderGeometry(0.7, 3.4, 6.2, 64, 1, true),
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      k: {
        value: 0
      }
    },
    vertexShader:
      'varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vP=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:
      'varying vec2 vU;varying vec3 vN,vP;uniform float k;void main(){float b=pow(abs(dot(normalize(vN),normalize(vP))),2.2);gl_FragColor=vec4(vec3(1.,.86,.62)*b*pow(vU.y,2.2)*k*.34,1.);}'
  })
);
haz.position.y = -3.5;
cab.add(haz);
haz.visible = false;

// reloj de pared con la hora de Buenos Aires
// reloj de pared con la hora de Buenos Aires
const rel = new THREE.Group();
rel.position.set(9.9, 5.15, -3.85);
rel.scale.setScalar(0.85);
sc.add(rel);
const aro = cil(1.15, 1.15, 0.2, M.rojo, 0, 0, 0, rel, 80);
aro.rotation.x = Math.PI / 2;
const cara = cil(1.02, 1.02, 0.02, M.blanco, 0, 0, 0.1, rel, 80);
cara.rotation.x = Math.PI / 2;
for (let i = 0; i < 12; i++) {
  const a = (i * Math.PI) / 6,
    o = pon(
      new THREE.BoxGeometry(0.045, i % 3 ? 0.1 : 0.2, 0.02),
      M.negro,
      Math.sin(a) * 0.86,
      Math.cos(a) * 0.86,
      0.12,
      rel,
      false
    );
  o.rotation.z = -a;
}
const aguja = (w, l, m, z) => {
  const g = new THREE.Group();
  g.position.z = z;
  pon(new THREE.BoxGeometry(w, l, 0.02), m, 0, l / 2 - 0.1, 0, g, false);
  rel.add(g);
  return g;
};
export const aH = aguja(0.08, 0.6, M.negro, 0.13),
  aM = aguja(0.055, 0.86, M.negro, 0.15),
  aS = aguja(0.025, 0.95, M.rojo, 0.17);
