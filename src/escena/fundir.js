import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { app } from '../app.js';
import { quant } from '../pantallas/monitor.js';
import { panel } from '../juegos/esquivar.js';
import { sc } from './base.js';
import { abajo, manchas } from './habitacion.js';
import { kb, nb, raton, sv, tp } from './aparatos.js';
import { cab, lam, mate, ter } from './objetos.js';

// funde las piezas quietas que comparten material: muchos menos dibujos por cuadro
const fundir = (padre, piezas = padre.children) => {
  const por = new Map();
  for (const o of [...piezas])
    if (o.isMesh && !o.isInstancedMesh && !o.userData.pantalla && !manchas.includes(o) && !o.children.length) {
      const k = o.material.uuid + o.castShadow;
      por.has(k) ? por.get(k).push(o) : por.set(k, [o]);
    }
  const listas = [];
  for (const l of por.values())
    if (l.length > 1) {
      const gs = l.map(o => {
        o.updateMatrix();
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix);
        for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
        return g;
      });
      const m = new THREE.Mesh(mergeVertices(mergeGeometries(gs)), l[0].material);
      m.castShadow = l[0].castShadow;
      m.receiveShadow = true;
      Object.assign(m.userData, l[0].userData);
      l.forEach(o => {
        padre.remove(o);
        o.geometry.dispose();
      });
      padre.add(m);
      listas.push(m);
    }
  return listas;
};
const pisos = new Set(abajo);
abajo.length = 0;
abajo.push(
  ...fundir(
    sc,
    sc.children.filter(o => pisos.has(o))
  )
);
sc.children.filter(o => pisos.has(o)).forEach(o => abajo.push(o));
fundir(
  sc,
  sc.children.filter(o => o.isMesh && !abajo.includes(o))
);
for (const g of [...sc.children].filter(o => o.isGroup)) fundir(g);
for (const g of [tp, cab]) fundir(g);
{
  const g = mergeGeometries(
      manchas.map(o => {
        o.updateMatrix();
        return o.geometry.clone().applyMatrix4(o.matrix);
      })
    ),
    una = new THREE.Mesh(g, manchas[0].material);
  manchas.forEach(o => sc.remove(o));
  manchas.length = 0;
  manchas.push(una);
  sc.add(una);
}

// todo lo que apoya en la mesa puede saltar
// todo lo que apoya en la mesa puede saltar
export const saltan = [
  nb,
  sv,
  kb,
  raton,
  mate,
  ter,
  lam,
  ...sc.children.filter(o => o.isGroup && (o.children.includes(quant.malla) || o.children.includes(panel.malla)))
].map(o => ({
  o,
  y0: o.position.y,
  y: 0,
  v: 0,
  g: 0,
  vg: 0,
  z0: o.rotation.z,
  listo: true
}));
export const saltar = (s, f) => {
  s.v = f;
  s.vg = (Math.random() - 0.5) * f * 0.5;
  app.mover = true;
};
