import * as THREE from 'three';
import { RoundedBoxGeometry as RBox } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { app } from '../app.js';
import { suena } from '../interfaz/sonido.js';
import { quant } from '../pantallas/monitor.js';
import { terminal } from '../juegos/turnero.js';
import { panel } from '../juegos/esquivar.js';
import { celu } from '../juegos/mercado.js';
import { M, V, caja3, cil, conOla, mat, pon, ren, sc } from './base.js';
import { mancha } from './habitacion.js';

// pantallas
export const pantallas = [];
const vidrio = (p, w, h, padre, z) => {
  p.tex = new THREE.CanvasTexture(p.cv);
  p.tex.colorSpace = THREE.SRGBColorSpace;
  p.tex.anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy());
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: p.tex,
      toneMapped: false,
      color: '#000'
    })
  );
  o.position.z = z;
  padre.add(o);
  o.userData.pantalla = true;
  pantallas.push(o);
  p.malla = o;
  return o;
};
const monitor = (p, w, h, x, y, z, ry, sec) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  sc.add(g);
  caja3(w + 0.26, h + 0.26, 0.2, 0.09, M.rojo, 0, 0, 0, g);
  caja3(w * 0.5, h * 0.5, 0.3, 0.12, M.rojo, 0, 0, -0.2, g);
  pon(new THREE.PlaneGeometry(w + 0.08, h + 0.08), M.negro, 0, 0, 0.102, g, false);
  vidrio(p, w, h, g, 0.106);
  cil(0.17, 0.17, y + 0.1, M.hondo, 0, -y / 2, -0.45, g);
  caja3(2.1, 0.1, 1.5, 0.05, M.rojo, 0, -y + 0.05, -0.35, g);
  g.traverse(o => (o.userData.sec = sec));
  mancha(x + Math.sin(ry) * -0.35, z - 0.35, 3.4, 2.6, ry);
  return g;
};
monitor(quant, 6.8, 3.825, 0, 3.05, -1.7, 0, 'backtest');
monitor(panel, 2.95, 5.244, 5.7, 3.35, -1.15, -0.42, 'companion');

// notebook
// notebook
export const nb = new THREE.Group();
nb.position.set(-5.5, 0, 0.35);
nb.rotation.y = 0.42;
sc.add(nb);
caja3(3.5, 0.13, 2.4, 0.06, M.rojo, 0, 0.09, 0, nb);
caja3(1.1, 0.02, 0.7, 0.01, M.hondo, 0, 0.16, 0.75, nb);
const mini = new THREE.InstancedMesh(new RBox(0.2, 0.05, 0.2, 1, 0.03), M.hondo, 48),
  aux = new THREE.Object3D();
for (let i = 0; i < 48; i++) {
  aux.position.set(-1.32 + (i % 12) * 0.24, 0.17, -0.72 + Math.floor(i / 12) * 0.24);
  aux.updateMatrix();
  mini.setMatrixAt(i, aux.matrix);
}
mini.receiveShadow = true;
nb.add(mini);
const tapa = new THREE.Group();
tapa.position.set(0, 0.14, -1.16);
tapa.rotation.x = -0.3;
nb.add(tapa);
export const tp = new THREE.Group();
tp.position.y = 1.18;
tapa.add(tp);
caja3(3.5, 2.34, 0.09, 0.04, M.rojo, 0, 0, 0, tp);
vidrio(terminal, 3.28, 2.114, tp, 0.048);
pon(new THREE.PlaneGeometry(3.36, 2.2), M.negro, 0, 0, 0.046, tp, false);
nb.traverse(o => (o.userData.sec = 'turnero'));
mancha(-5.5, 0.35, 4.6, 3.4, 0.42);

// servidor
// servidor
export const sv = new THREE.Group();
sv.position.set(-8.3, 0, -2.1);
sv.rotation.y = 0.3;
sc.add(sv);
caja3(1.7, 2.5, 2, 0.12, M.rojo, 0, 1.3, 0, sv);
for (let i = 0; i < 6; i++) caja3(1.2, 0.07, 0.06, 0.02, M.hondo, 0, 0.55 + i * 0.17, 1, sv);
export const leds = [0, 1, 2].map(i => {
  const l = pon(
    new THREE.SphereGeometry(0.055, 16, 12),
    new THREE.MeshBasicMaterial({
      color: '#a9e2ff',
      toneMapped: false
    }),
    -0.5 + i * 0.22,
    2.15,
    1.01,
    sv,
    false
  );
  return l;
});
sv.traverse(o => (o.userData.sec = 'turnero'));
mancha(-8.3, -2.1, 3, 3.2, 0.3);

// cable del monitor al servidor
// cable del monitor al servidor
pon(
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      V(-0.4, 0.9, -2.3),
      V(-0.8, 0.07, -2.9),
      V(-3, 0.06, -3.1),
      V(-5.6, 0.06, -2.6),
      V(-6.8, 0.06, -3.1),
      V(-7.7, 0.3, -3)
    ]),
    90,
    0.055,
    10
  ),
  M.hondo
);
pon(
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      V(-7.6, 0.3, -1.1),
      V(-7.4, 0.06, -0.3),
      V(-7.9, 0.06, 0.5),
      V(-7.5, 0.06, 1.1),
      V(-7.0, 0.1, 0.95)
    ]),
    90,
    0.055,
    10
  ),
  M.hondo
);

// teclado: cada tecla responde a la tuya
// teclado: cada tecla responde a la tuya
export const kb = new THREE.Group();
kb.position.set(-0.5, 0, 1.75);
kb.rotation.x = 0.035;
sc.add(kb);
caja3(4.35, 0.16, 1.62, 0.07, M.rojo, 0, 0.12, 0, kb);
mancha(-0.5, 1.75, 5.2, 2.5);
const filas = [
  'Escape,Digit1,Digit2,Digit3,Digit4,Digit5,Digit6,Digit7,Digit8,Digit9,Digit0,Minus,Equal,Backspace:2',
  'Tab:1.5,KeyQ,KeyW,KeyE,KeyR,KeyT,KeyY,KeyU,KeyI,KeyO,KeyP,BracketLeft,BracketRight,Backslash:1.5',
  'CapsLock:1.75,KeyA,KeyS,KeyD,KeyF,KeyG,KeyH,KeyJ,KeyK,KeyL,Semicolon,Quote,Enter:2.25',
  'ShiftLeft:2.25,KeyZ,KeyX,KeyC,KeyV,KeyB,KeyN,KeyM,Comma,Period,Slash,ShiftRight:2.75',
  'ControlLeft:1.25,MetaLeft:1.25,AltLeft:1.25,Space:6.25,AltRight:1.25,MetaRight:1.25,ContextMenu:1.25,ControlRight:1.25'
];
const U = 0.278;
export const teclas = [];
filas.forEach((f, r) => {
  let x = -7.5;
  for (const t of f.split(',')) {
    const [code, a = 1] = t.split(':');
    teclas.push({
      code,
      w: +a,
      x: (x + a / 2) * U,
      z: (r - 2) * 0.284,
      y: 0,
      m: 0
    });
    x += +a;
  }
});
export const caps = new THREE.InstancedMesh(new RBox(1, 0.15, 0.24, 2, 0.045), conOla(mat('#fff', 0.5)), teclas.length);
caps.castShadow = caps.receiveShadow = true;
kb.add(caps);
export const ponTecla = (k, i) => {
  aux.position.set(k.x, 0.255 - k.y * 0.075, k.z);
  aux.scale.set(k.w * U - 0.035, 1, 1);
  aux.updateMatrix();
  caps.setMatrixAt(i, aux.matrix);
};
teclas.forEach((k, i) => {
  ponTecla(k, i);
  caps.setColorAt(i, new THREE.Color(['Escape', 'Enter', 'Space'].includes(k.code) ? '#8fd6fb' : '#e4513d'));
});
app.tecla = (code, abajo) => {
  const k = teclas.find(t => t.code === code);
  if (k) {
    if (abajo && !k.m && !document.body.classList.contains('eligiendo')) suena('tecla');
    k.m = +abajo;
    app.mover = true;
  }
};
addEventListener('blur', () => {
  teclas.forEach(k => (k.m = 0));
  app.mover = true;
});
// mouse
// mouse
export const raton = pon(
  new THREE.SphereGeometry(0.5, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2),
  M.blanco,
  2.55,
  0.03,
  1.8
);
raton.scale.set(0.62, 0.62, 1);
mancha(2.55, 1.8, 1.1, 1.6);

// celular en su soporte
// celular en su soporte
export const cel = new THREE.Group();
sc.add(cel);
caja3(1.06, 2.14, 0.1, 0.05, M.negro, 0, 0, 0, cel);
vidrio(celu, 0.97, 2.005, cel, 0.053);
cel.traverse(o => (o.userData.sec = 'mercado'));
export const celA = {
    p: V(7.3, 1.2, 1.9),
    r: new THREE.Euler(-0.24, -0.3, 0)
  },
  celB = {
    p: V(7.3, 2.1, 2.5),
    r: new THREE.Euler(0, -0.12, 0)
  };
caja3(0.8, 0.12, 0.8, 0.05, M.rojo, 7.3, 0.06, 1.85);
const apoyo = caja3(0.5, 1.1, 0.08, 0.03, M.rojo, 7.32, 0.6, 1.6);
apoyo.rotation.x = -0.24;
mancha(7.3, 1.8, 1.5, 1.5);

// mate, bombilla y termo
