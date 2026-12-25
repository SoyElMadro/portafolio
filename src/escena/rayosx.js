import * as THREE from 'three';
import { app } from '../app.js';
import { $ } from '../comun.js';
import { sobreFondo } from '../interfaz/pintura.js';
import { sc } from './base.js';
import { manchas } from './habitacion.js';
import { haz } from './objetos.js';
import { bombita, sol } from './luces.js';

// radiografía
export const alambre = new THREE.MeshBasicMaterial({
  color: '#fff',
  wireframe: true,
  transparent: true,
  opacity: 0.28
});
const mallas = [];
sc.traverse(o => {
  if (o.isMesh && !o.userData.pantalla && o !== haz && !manchas.includes(o)) mallas.push([o, o.material]);
});
export const fondoRayos = new THREE.Color(),
  fondo = new THREE.Color();
sc.background = fondo;
$('#rayos').onclick = () => {
  app.rayos = !app.rayos;
  $('#rayos').setAttribute('aria-pressed', app.rayos);
  $('#rayos').textContent = app.rayos ? 'Volver' : 'Ver por dentro';
  mallas.forEach(([o, m]) => (o.material = app.rayos ? alambre : m));
  manchas.forEach(o => (o.visible = !app.rayos));
  sc.background = app.rayos ? fondoRayos : fondo;
  document.body.classList.toggle('rayos', app.rayos);
  sobreFondo();
  sol.shadow.needsUpdate = bombita.shadow.needsUpdate = true;
  app.mover = true;
  if (!app.rayos) $('#datos').textContent = '';
};

// la lámpara mira hacia donde apunta el mouse
