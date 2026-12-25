import { app } from '../../app.js';
import { C, quieto, suave } from '../../comun.js';
import { deHex, deHsl } from '../../color.js';
import { suena } from '../../interfaz/sonido.js';
import { cart } from '../../juegos/cartuchos.js';
import { duelo, pasoDuelo, velasFuera } from '../../juegos/duelo.js';
import { quant } from '../../pantallas/monitor.js';
import { conIndice } from '../../juegos/turnero.js';
import { panel, pasoPelea, pelea } from '../../juegos/esquivar.js';
import { P, pintar } from '../../pantallas/todas.js';
import { ponerColor } from '../../interfaz/pintura.js';
import { cortarJuegos } from '../../interfaz/navegacion.js';
import { V } from '../base.js';
import { leds, sv } from '../aparatos.js';
import { saltan, saltar } from '../fundir.js';
import { brillo } from '../luces.js';
import { salpica } from '../entrada.js';
import { PALETA } from './fisica.js';
import { cuerpos, mechas, ponerVelas } from './velas.js';
import { fichas, meta60, moverGente, muro } from './clientes.js';
import { moverBala } from './proyectiles.js';
import { moverMuebles } from './muebles.js';
import { moverCarts } from './cartuchos.js';
import { bot, colorArco, domo, mRojo } from './boton.js';
import { estallar, moverChispas } from './chispas.js';

// ── un paso de todos los juegos; devuelve si hay que volver a dibujar
let cuadroN = 0;
export const jugar = dt => {
  let vivo = false,
    bulto = false;
  cuadroN++;
  cortarJuegos(app.sAct);
  pasoDuelo(dt);
  pasoPelea(dt);
  if (duelo.fase === 'jugando') {
    pintar(quant);
    vivo = true;
  }
  if (pelea.on) {
    pintar(panel);
    vivo = true;
  }
  if (cart >= 0 && Math.abs(app.sAct - 5) < 0.6 && cuadroN % 2) {
    pintar(quant);
    vivo = true;
  }
  const q3 = velasFuera() && !app.rayos ? 1 : 0;
  if (Math.abs(q3 - app.k3) > 0.002) {
    app.k3 += (q3 - app.k3) * (1 - Math.exp(-4.5 * dt));
    vivo = true;
    if (q3 === 0 && app.k3 < 0.02) {
      app.k3 = 0;
      quant.sucia = true;
    }
  }
  cuerpos.visible = mechas.visible = app.k3 > 0.01;
  if (app.k3 > 0.01) ponerVelas();
  if (fichas.visible) bulto = moverGente(dt) || bulto;
  const ob = 1 + meta60 * 0.42;
  if (Math.abs(app.hinchV) > 0.01 || Math.abs(ob - 1 - app.hinch) > 0.001) {
    app.hinchV += ((ob - 1 - app.hinch) * 210 - app.hinchV * 11) * dt;
    app.hinch += app.hinchV * dt;
    sv.scale.set(1 + app.hinch, 1 + app.hinch * 0.55, 1 + app.hinch);
    bulto = true;
  }
  if (meta60 > 0.3) {
    sv.rotation.y = 0.3 + Math.sin(performance.now() * 0.06) * 0.03 * meta60;
    leds.forEach(l => l.material.color.set('#ff4a38'));
    vivo = true;
  } else if (sv.rotation.y !== 0.3) {
    sv.rotation.y = 0.3;
    leds.forEach(l => l.material.color.set(C.hielo));
  }
  const mu = muro.material.uniforms.k,
    base0 = conIndice && Math.abs(app.sAct - 2) < 1 ? 0.28 : 0;
  if (Math.abs(mu.value - base0) > 0.003) {
    mu.value += (base0 - mu.value) * (1 - Math.exp(-4 * dt));
    vivo = true;
  }
  muro.visible = mu.value > 0.01;
  vivo = moverBala(dt) || vivo;
  bulto = moverMuebles(dt) || bulto;
  bulto = moverCarts(dt) || bulto;
  if (app.celEmp > 0) {
    app.celEmp = Math.max(0, app.celEmp - dt * 2.4);
    vivo = true;
  }
  const b6 = app.sAct > 5.5 ? 1 : 0;
  if (Math.abs(b6 - app.k6) > 0.001) {
    app.k6 += (b6 - app.k6) * (1 - Math.exp(-7 * dt));
    bot.visible = app.k6 > 0.001;
    bot.scale.setScalar(Math.max(0.0001, app.k6));
    bulto = true;
  }
  if (app.k6 > 0.5) {
    app.aprieta = Math.max(0, app.aprieta - dt * 2.6);
    domo.scale.y = 0.62 - 0.34 * suave(app.aprieta);
    mRojo.emissiveIntensity = 0.45 + 0.4 * Math.sin(performance.now() * 0.005) + app.aprieta * 2;
    vivo = !quieto || vivo;
  }
  if (app.fiestaT > 0) {
    const an = app.fiestaT;
    app.fiestaT -= dt;
    vivo = true;
    if (Math.floor(an / 0.32) !== Math.floor(app.fiestaT / 0.32)) {
      const x = -8 + Math.random() * 16;
      estallar(V(x, 0.1, -1 + Math.random() * 3.5), PALETA.concat('#ff3b2f'), 46, 11);
      saltan.forEach(s => {
        if (Math.random() < 0.6 && !s.y) saltar(s, 3 + Math.random() * 4);
      });
      suena('pop');
    }
    brillo.forEach((l, i) => {
      l.color.setHSL((performance.now() * 0.0007 + i * 0.33) % 1, 0.9, 0.6);
    });
    if (app.fiestaT <= 0) app.pintarEscena();
  }
  if (app.arcoT > 0) {
    const a = app.arcoT;
    app.arcoT -= dt;
    if (Math.floor(a * 9) !== Math.floor(app.arcoT * 9)) {
      ponerColor(app.arcoT > 0 ? deHex(deHsl(((14 - app.arcoT) * 55) % 360, 0.75, 0.27)) : colorArco);
      app.pintarEscena();
    }
    vivo = true;
  }
  if (app.contratado && app.sAct > 5.4 && cuadroN % 8 === 0) {
    Object.values(P).forEach(p => (p.sucia = true));
    vivo = true;
  }
  if (salpica.visible) vivo = moverChispas(dt) || vivo;
  return bulto ? 2 : vivo ? 1 : 0;
};
