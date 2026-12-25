import * as THREE from 'three';
import { app } from '../../app.js';
import { M, caja3, cil, pon, sc } from '../base.js';
import { etiqueta } from './cartuchos.js';

// ── El botón
export const bot = new THREE.Group();
bot.position.set(4.6, 0, 2.35);
bot.rotation.y = -0.35;
bot.scale.setScalar(0.0001);
sc.add(bot);
cil(1.12, 1.2, 0.34, M.negro, 0, 0.17, 0, bot, 72);
cil(0.95, 0.95, 0.1, M.hielo, 0, 0.37, 0, bot, 72);
export const mRojo = new THREE.MeshPhysicalMaterial({
    color: '#ff2b1c',
    roughness: 0.22,
    clearcoat: 1,
    emissive: '#ff2b1c',
    emissiveIntensity: 0.3
  }),
  domo = pon(new THREE.SphereGeometry(0.8, 64, 32, 0, 6.2832, 0, Math.PI / 2), mRojo, 0, 0.4, 0, bot);
domo.scale.y = 0.62;
{
  const t = etiqueta(1024, 220, c => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, 1024, 220);
    c.fillStyle = '#d3170b';
    c.font = '900 210px "Darker Grotesque"';
    c.textAlign = 'center';
    c.fillText('CONTRATAR', 512, 172, 960);
  });
  const p = caja3(2.1, 0.52, 0.08, 0.03, M.blanco, 0, 0.28, 1.32, bot);
  p.rotation.x = -0.35;
  const q = pon(
    new THREE.PlaneGeometry(1.98, 0.425),
    new THREE.MeshBasicMaterial({
      map: t
    }),
    0,
    0.295,
    1.366,
    bot,
    false
  );
  q.rotation.x = -0.35;
}
bot.traverse(o => (o.userData.boton = true));
bot.visible = false;
app.k6 = 0;
app.aprieta = 0;
app.fiestaT = 0;
export const festejar = () => {
  app.aprieta = 1;
  app.fiestaT = 3.6;
  app.temblor = 0.5;
};
app.arcoT = 0;
export let colorArco = null;
export const arcoiris = () => {
  app.arcoT = 14;
  colorArco = [...app.base];
};
