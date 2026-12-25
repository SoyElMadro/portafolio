import * as THREE from 'three';
import { app } from '../../app.js';
import { lim } from '../../comun.js';
import { suena } from '../../interfaz/sonido.js';
import { conIndice, llega } from '../../juegos/turnero.js';
import { V, cam, mat, sc } from '../base.js';
import { nb, sv } from '../aparatos.js';
import { saltar } from '../fundir.js';
import { PALETA, brilla, caer, colT, nada, saltoDe, tmp } from './fisica.js';

// ── Turnero: 60 clientes contra el servidor
const NF = 60,
  pf = [
    [0, 0],
    [0.17, 0],
    [0.18, 0.05],
    [0.11, 0.11],
    [0.075, 0.24],
    [0.08, 0.3],
    [0.12, 0.315],
    [0.12, 0.345],
    [0.07, 0.36]
  ];
for (let a = -0.9; a <= 1.571; a += 0.22) pf.push([Math.cos(a) * 0.125, 0.47 + Math.sin(a) * 0.125]);
pf.push([0, 0.595]);
export const fichas = new THREE.InstancedMesh(
  new THREE.LatheGeometry(
    pf.map(p => new THREE.Vector2(...p)),
    22
  ),
  brilla(mat('#fff', 0.35), 0.12),
  NF
);
const gente = Array.from(
  {
    length: NF
  },
  () => ({
    e: 'no',
    p: V(0, 0, 0),
    v: V(0, 0, 0),
    r: V(0, 0, 0),
    w: V(0, 0, 0),
    s: V(0, 0, 0),
    t: 0,
    alto: 1,
    vida: 0
  })
);
fichas.castShadow = true;
fichas.raycast = nada;
fichas.visible = false;
fichas.frustumCulled = false;
sc.add(fichas);
app.hinch = 0;
app.hinchV = 0;
export let meta60 = 0;
const puerta = V(0, 1.35, 1.08);
const pW = V(0, 0, 0);
const nW = V(0, 0, 0);
export const adel = V(0, 0, 0);
export const der = V(0, 0, 0);
const arr = V(0, 0, 0);
export const muro = new THREE.Mesh(
  new THREE.PlaneGeometry(3.1, 3.3),
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      k: {
        value: 0
      },
      c: {
        value: new THREE.Color('#a9e2ff')
      }
    },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 u;uniform float k;uniform vec3 c;float hx(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.866)),p.x);}void main(){vec2 p=u*9.,r=vec2(1.,1.732),h=r*.5,a=mod(p,r)-h,b=mod(p-h,r)-h,g=dot(a,a)<dot(b,b)?a:b;float e=smoothstep(.36,.49,hx(g)),d=length(u-.5)*2.,m=smoothstep(1.,.55,d);gl_FragColor=vec4(c*(e*1.1+.16)*m*k,1.);}'
  })
);
muro.position.set(0, 1.5, 1.5);
muro.raycast = nada;
sv.add(muro);
export const ejes = () => {
  cam.matrixWorld.extractBasis(der, arr, adel);
  adel.negate();
};
export const lanzar = n => {
  ejes();
  sv.updateWorldMatrix(true, false);
  fichas.visible = true;
  gente.forEach((g, i) => {
    g.e = i < n ? 'va' : 'no';
    g.t = -i * 0.032 - 0.15;
    g.vida = 0;
    g.alto = 1.2 + Math.random() * 1.8;
    g.s
      .copy(cam.position)
      .addScaledVector(adel, 3.2)
      .addScaledVector(der, -2.6 + Math.random() * 3.6)
      .addScaledVector(arr, -1.7 - Math.random() * 0.6);
    g.w.set(Math.random() * 9, Math.random() * 6, Math.random() * 9);
    fichas.setColorAt(i, colT.set(PALETA[i % 6]));
  });
  fichas.instanceColor.needsUpdate = true;
};
export const moverGente = dt => {
  let vivo = false;
  pW.copy(puerta).applyMatrix4(sv.matrixWorld);
  nW.set(0, 0, 1).applyQuaternion(sv.quaternion);
  gente.forEach((g, i) => {
    let esc = 0;
    if (g.e === 'va') {
      vivo = true;
      g.t += dt / 0.72;
      const u = lim(g.t);
      if (g.t > 0) {
        esc = 1;
        g.p.lerpVectors(g.s, pW, u);
        g.p.y += Math.sin(u * Math.PI) * g.alto + ((i % 5) - 2) * 0.16 * u;
        g.p.x += ((i % 3) - 1) * 0.2 * u;
        g.r.addScaledVector(g.w, dt);
      }
      if (g.t >= 1) {
        if (llega(i)) {
          g.e = 'dentro';
          if (!conIndice) {
            meta60 += 1 / 60;
            app.hinchV += 0.5;
            if (i % 3 === 0) suena('pop');
          } else suena('ok');
        } else {
          g.e = 'libre';
          g.v
            .copy(nW)
            .multiplyScalar(4 + Math.random() * 6)
            .add(V((Math.random() - 0.3) * 6, 2 + Math.random() * 6, (Math.random() - 0.3) * 3));
          g.w.multiplyScalar(1.8);
          muro.material.uniforms.k.value = 1;
          if (i % 2) suena('rebote');
          if (i % 6 === 0) app.estallar(g.p, '#a9e2ff', 5, 3);
        }
      }
    } else if (g.e === 'libre') {
      vivo = true;
      g.vida += dt;
      const piso = caer(g, dt, 0.02);
      if (piso && !g.v.y) {
        g.w.multiplyScalar(Math.exp(-7 * dt));
        g.r.x += (1.45 - (g.r.x % 6.28)) * dt * 5;
      }
      g.r.addScaledVector(g.w, dt);
      esc = 1 - lim((g.vida - 2.8) / 0.5);
      if (g.vida > 3.4 || g.p.y < -9) g.e = 'no';
    }
    tmp.position.copy(g.p);
    tmp.rotation.set(g.r.x, g.r.y, g.r.z);
    tmp.scale.setScalar(Math.max(0.0001, esc * 1.15));
    tmp.updateMatrix();
    fichas.setMatrixAt(i, tmp.matrix);
  });
  fichas.instanceMatrix.needsUpdate = true;
  if (!vivo) fichas.visible = false;
  return vivo;
};
export const reventar = () => {
  const top = V(sv.position.x, 2.9, sv.position.z);
  gente.forEach(g => {
    if (g.e !== 'dentro') return;
    g.e = 'libre';
    g.vida = 0;
    g.p.copy(top);
    g.v.set((Math.random() - 0.35) * 11, 7 + Math.random() * 11, Math.random() * 9);
    g.w.set(Math.random() * 14, Math.random() * 9, Math.random() * 14);
  });
  fichas.visible = true;
  meta60 = 0;
  app.hinchV = -9;
  app.temblor = 1;
  app.estallar(top, '#ff4a38', 70, 10);
  saltar(saltoDe(sv), 9);
  saltar(saltoDe(nb), 5);
};
export const proteger = v => {
  meta60 = 0;
  muro.material.uniforms.k.value = v ? 1.5 : 0;
};
