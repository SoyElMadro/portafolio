import * as THREE from 'three';
import { app } from '../app.js';
import { $, lim, quieto, tactil } from '../comun.js';
import { suena } from '../interfaz/sonido.js';
import { elegirCart } from '../juegos/cartuchos.js';
import { charlar } from '../juegos/mercado.js';
import { contratar } from '../juegos/contratar.js';
import { vivoLiq } from '../interfaz/mezclador.js';
import { cambiarLuz, ir } from '../interfaz/navegacion.js';
import { V, cam, lienzo } from './base.js';
import { cel, kb, nb, raton, sv } from './aparatos.js';
import { cab, haz, mate, ter } from './objetos.js';
import { saltar } from './fundir.js';
import { H, W, encuadrar } from './camara.js';
import { alambre } from './rayosx.js';
import { hA, quiere, suelo } from './lampara.js';
import { monP, monQ, saltoDe } from './juegos/fisica.js';
import { muro } from './juegos/clientes.js';
import { muebles } from './juegos/muebles.js';
import { carts } from './juegos/cartuchos.js';
import { bot } from './juegos/boton.js';

// tocar objetos
const rayo = new THREE.Raycaster();
const pt = new THREE.Vector2();
export const zonas = [];
// cajas invisibles para el mouse: probar contra diez cajas y no contra miles de triángulos
const zona = (o, datos, engorde = 0) => {
  o.updateWorldMatrix(true, true);
  const inv = o.matrixWorld.clone().invert(),
    b = new THREE.Box3(),
    t = new THREE.Box3();
  o.traverse(m => {
    if (m.isMesh && m !== haz && m !== muro && m.visible) {
      m.geometry.computeBoundingBox();
      b.union(t.copy(m.geometry.boundingBox).applyMatrix4(inv.clone().multiply(m.matrixWorld)));
    }
  });
  const c = b.getCenter(V(0, 0, 0)),
    d = b.getSize(V(0, 0, 0)).addScalar(engorde),
    z = new THREE.Mesh(new THREE.BoxGeometry(d.x, d.y, d.z), alambre);
  z.position.copy(c);
  z.visible = false;
  z.userData = datos;
  o.add(z);
  zonas.push(z);
};
const bajo = e => {
  pt.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2);
  rayo.setFromCamera(pt, cam);
  return (
    rayo.intersectObjects(muebles.length ? zonas.concat(muebles.map(m => m.o)) : zonas, false)[0]?.object.userData || {}
  );
};
lienzo.addEventListener('click', e => {
  const u = bajo(e);
  if (u.boton) contratar();
  else if (u.cartucho !== undefined) elegirCart(u.cartucho);
  else if (u.mueble) {
    u.mueble.v.y = 6;
    u.mueble.w.y = 5;
    u.mueble.p.y += 0.03;
    charlar(u.mueble.tipo, u.mueble.i);
  } else if (u.lampara) {
    cambiarLuz();
    suena('click');
  } else if (u.sec) ir(u.sec);
  else if (u.salta) {
    saltar(u.salta, 7.5);
    suena('pop');
  }
});
zona(monQ, {
  sec: 'backtest'
});
zona(monP, {
  sec: 'companion'
});
zona(nb, {
  sec: 'turnero'
});
zona(sv, {
  sec: 'turnero'
});
zona(cel, {
  sec: 'mercado'
});
zona(
  cab,
  {
    lampara: true
  },
  0.3
);
zona(bot, {
  boton: true
});
for (const o of [mate, ter, raton, kb])
  zona(o, {
    salta: saltoDe(o)
  });
carts.forEach((c, i) =>
  zona(c.g, {
    cartucho: i
  })
);
const apuntarA = (x, y) => {
  pt.set((x / W) * 2 - 1, 1 - (y / H) * 2);
  rayo.setFromCamera(pt, cam);
  if (rayo.ray.intersectPlane(suelo, hA) && hA.z > -4) quiere.set(lim(hA.x, -8.5, 8.5), 0, lim(hA.z, -2.2, 3.6));
  else quiere.set(lim(rayo.ray.origin.x + rayo.ray.direction.x * 26, -7, 7), 1.5, -1.2);
};
addEventListener(
  'pointermove',
  e => {
    if (!quieto && app.visto && !vivoLiq && e.pointerType === 'mouse') apuntarA(e.clientX, e.clientY);
  },
  {
    passive: true
  }
);
quiere.set(-3.6, 0, 0.9);
let ultHover = 0;
if (!tactil)
  addEventListener(
    'pointermove',
    e => {
      if (!quieto) {
        app.tx = (e.clientX / W) * 2 - 1;
        app.ty = (e.clientY / H) * 2 - 1;
      }
      if (e.target === lienzo && e.timeStamp - ultHover > 90) {
        ultHover = e.timeStamp;
        const u = bajo(e);
        lienzo.style.cursor =
          u.lampara || u.sec || u.salta || u.boton || u.mueble || u.cartucho !== undefined ? 'pointer' : '';
      }
    },
    {
      passive: true
    }
  );
// en el celular la barra del navegador aparece y desaparece al scrollear: no rehacer todo por eso
// en el celular la barra del navegador aparece y desaparece al scrollear: no rehacer todo por eso
let wA = innerWidth,
  hA2 = innerHeight;
addEventListener('resize', () => {
  if (tactil && innerWidth === wA && Math.abs(innerHeight - hA2) < 140) return;
  wA = innerWidth;
  hA2 = innerHeight;
  encuadrar();
});
encuadrar();
app.pintarEscena();
$('#inicio>div') && new ResizeObserver(encuadrar).observe($('#inicio>div'));
