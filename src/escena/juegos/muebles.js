import * as THREE from 'three';
import { RoundedBoxGeometry as RBox } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { app } from '../../app.js';
import { lim, suave } from '../../comun.js';
import { suena } from '../../interfaz/sonido.js';
import { V, sc } from '../base.js';
import { cel } from '../aparatos.js';
import { caer, colT } from './fisica.js';

// ── Mercado: miniaturas que saltan del celular
const TELA = ['#6f8fb0', '#c8604d', '#5f8f6f', '#d3a24b'];
const MAD = ['#c98f5a', '#8d5d3b', '#b87945'];
export const muebles = [];
const cola = [];
const mMueble = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.55
});
let nMini = 0;
export const mini3 = tipo => {
  const gs = [],
    b = (w, h, d, x, y, z, c, r = 0.04) => {
      const q = new RBox(w, h, d, 2, r).translate(x, y, z),
        n = q.attributes.position.count,
        k = colT.set(c),
        a = new Float32Array(n * 3);
      for (let j = 0; j < n; j++) a.set([k.r, k.g, k.b], j * 3);
      q.setAttribute('color', new THREE.BufferAttribute(a, 3));
      gs.push(q);
    },
    i = nMini++,
    m = MAD[i % 3],
    t = TELA[i % 4];
  if (tipo === 'mesa') {
    b(1.05, 0.08, 0.62, 0, 0.56, 0, m);
    for (const x of [-0.44, 0.44]) for (const z of [-0.23, 0.23]) b(0.07, 0.54, 0.07, x, 0.27, z, m, 0.02);
  } else if (tipo === 'heladera') {
    b(0.58, 1.15, 0.54, 0, 0.58, 0, i % 2 ? '#eef2f4' : '#b9c6ce', 0.06);
    b(0.59, 0.02, 0.55, 0, 0.78, 0, '#5a6a78', 0.005);
    b(0.03, 0.16, 0.04, 0.2, 0.92, 0.28, '#5a6a78', 0.01);
    b(0.03, 0.3, 0.04, 0.2, 0.55, 0.28, '#5a6a78', 0.01);
  } else {
    b(1.12, 0.26, 0.56, 0, 0.24, 0, t, 0.08);
    b(1.12, 0.5, 0.18, 0, 0.48, -0.24, t, 0.08);
    for (const x of [-0.54, 0.54]) b(0.17, 0.4, 0.58, x, 0.34, 0.02, t, 0.07);
    b(0.9, 0.12, 0.42, 0, 0.42, 0.05, '#ffffff', 0.05);
  }
  const g = new THREE.Mesh(mergeGeometries(gs), mMueble);
  g.castShadow = g.receiveShadow = true;
  const cu = {
    o: g,
    tipo,
    i,
    p: V(0, 0, 0),
    v: V(0, 0, 0),
    r: V(0, 0, 0),
    w: V(0, 0, 0),
    k: 0,
    fuera: false
  };
  g.userData.mueble = cu;
  sc.add(g);
  return cu;
};
export const sacar3 = (tipo, n) => {
  for (let i = 0; i < n; i++)
    cola.push({
      t: i * 0.085,
      tipo: tipo || ['mesa', 'heladera', 'sillón'][i % 3]
    });
};
export const moverMuebles = dt => {
  let vivo = false;
  for (const c of cola) c.t -= dt;
  while (cola.length && cola[0].t <= 0) {
    const c = cola.shift(),
      m = mini3(c.tipo);
    m.p.copy(cel.position).add(V(0, -0.1, 0.2));
    m.v.set(-5.4 + Math.random() * 5.6, 4 + Math.random() * 4, -0.7 + Math.random() * 1.5);
    m.r.set(Math.random() * 3, Math.random() * 6, Math.random() * 3);
    m.w.set(Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * 10 - 5);
    muebles.push(m);
    suena('pop');
    app.celEmp = 0.5;
    if (muebles.length > 26) muebles.find(x => !x.fuera).fuera = true;
  }
  const lejos = Math.abs(app.sAct - 4) > 1.1;
  for (let a = muebles.length - 1; a >= 0; a--) {
    const m = muebles[a],
      q = m.v.lengthSq() > 0.02 || m.p.y > 0.02 || m.k < 1 || m.fuera || lejos;
    if (lejos) m.fuera = true;
    if (!q) continue;
    vivo = true;
    m.k = m.fuera ? m.k - dt * 4 : Math.min(1, m.k + dt * 5);
    if (m.k <= 0 || m.p.y < -9) {
      sc.remove(m.o);
      muebles.splice(a, 1);
      m.o.geometry.dispose();
      continue;
    }
    const piso = caer(m, dt, 0);
    if (piso) {
      const f = 1 - Math.exp(-11 * dt);
      m.r.x += (Math.round(m.r.x / 6.283) * 6.283 - m.r.x) * f;
      m.r.z += (Math.round(m.r.z / 6.283) * 6.283 - m.r.z) * f;
      m.w.multiplyScalar(Math.exp(-9 * dt));
    }
    m.r.addScaledVector(m.w, dt);
    if (m.p.y < 1)
      for (const o of muebles)
        if (o !== m && Math.abs(o.p.y - m.p.y) < 0.7) {
          const dx = m.p.x - o.p.x,
            dz = m.p.z - o.p.z,
            d = Math.hypot(dx, dz) || 0.01;
          if (d < 0.98) {
            const e = ((0.98 - d) / d) * 0.22;
            m.p.x += dx * e;
            m.p.z += dz * e;
            if (o.p.y < 0.05) {
              o.p.x -= dx * e;
              o.p.z -= dz * e;
              o.o.position.copy(o.p);
            }
          }
        }
    m.o.position.copy(m.p);
    m.o.rotation.set(m.r.x, m.r.y, m.r.z);
    m.o.scale.setScalar(suave(lim(m.k)) * 0.92);
  }
  return vivo || cola.length > 0;
};
app.celEmp = 0;
