import * as THREE from 'three';
import { app } from '../app.js';
import { C, lim } from '../comun.js';
import { aHex, lumin, mezcla } from '../color.js';
import { M, pintados } from './base.js';
import { manchas } from './habitacion.js';
import { caps, leds, teclas } from './aparatos.js';
import { brillo } from './luces.js';
import { fondo, fondoRayos } from './rayosx.js';

// un solo RGB pinta paredes, mesa, aparatos, sombras y luces
app.pintarEscena = () => {
  const osc = 1 - lim(lumin(app.base) / 0.06),
    T = (o, k, blanco = 0) => o.set(aHex(mezcla(mezcla([0, 0, 0], app.base, k), [255, 255, 255], blanco + osc * 0.05)));
  pintados.forEach(m => (m.userData.actual ||= new THREE.Color()));
  T(M.pared.color, 0.87);
  T(M.mesa.color, 0.93, osc * 0.03);
  T(M.rojo.color, 0.95, osc * 0.05);
  T(M.hondo.color, 0.7);
  T(M.tecla.color, 0.97, 0.1);
  T(fondoRayos, 0.5);
  T(fondo, 0.95);
  const ac = new THREE.Color(C.hielo === '#a9e2ff' ? '#8fd6fb' : '#ffc93c');
  M.hielo.color.copy(ac);
  M.esmalte.color.copy(ac);
  teclas.forEach((k, i) => caps.setColorAt(i, ['Escape', 'Enter', 'Space'].includes(k.code) ? ac : M.tecla.color));
  caps.instanceColor.needsUpdate = true;
  manchas.forEach(o => T(o.material.color, 0.22));
  M.negro.color.set(C.tinta);
  for (const o of leds) o.material.color.set(C.hielo);
  brillo[1].color.set(C.hielo);
  T(brillo[0].color, 1, 0.72);
  T(brillo[2].color, 1, 0.8);
  pintados.forEach(m => m.userData.actual.copy(m.color));
  caps.material.userData.actual.copy(M.tecla.color);
  app.mover = true;
};

// tocar objetos
