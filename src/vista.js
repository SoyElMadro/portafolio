import { app } from './app.js';
import { $, $$ } from './comun.js';
import { deHex } from './color.js';
import { VIDRIERA } from './juegos/cartuchos.js';
import { duelo } from './juegos/duelo.js';
import { ataque } from './juegos/turnero.js';
import { pelea } from './juegos/esquivar.js';
import { abrirMezcla, cuadroLiquido, entrar, mezclar, vivoLiq, volcarPintura } from './interfaz/mezclador.js';
import { fuentes, medirSecciones, modoPlano } from './ritmo.js';

let iniciado = false;
async function iniciar() {
  // recién acá se baja el 3D: la versión profesional no lo necesita
  if (iniciado) return;
  iniciado = true;
  abrirMezcla();
  $('#entrar').focus({
    preventScroll: true
  });
  medirSecciones();
  try {
    const letras = Promise.race([fuentes, new Promise(r => setTimeout(r, 1500))]);
    import('three');
    await letras;
    app.escena = (await import('./escena/indice.js')).escenaLista;
  } catch (e) {
    modoPlano(e.message);
  }
  app.arranco = true;
  if (globalThis.__prueba) {
    globalThis.__escena = app.escena;
    globalThis.__liq = {
      VIDRIERA,
      duelo,
      ataque,
      pelea,
      cuadroLiquido,
      volcarPintura,
      mezclar,
      deHex,
      entrar
    };
  }
}
export const simple = () => document.body.classList.contains('simple');
export function ponerVista() {
  const si = location.hash === '#profesional';
  document.title = si ? 'Gonzalo Madroñal, versión profesional' : 'Gonzalo Madroñal, desarrollador full stack';
  if (si === simple() && (si || iniciado)) return;
  document.body.classList.toggle('simple', si);
  if (si) scrollTo(0, 0);
  else {
    iniciar();
    medirSecciones();
    if (app.escena) app.escena.despertar();
    if (vivoLiq) {
      app.antesLiq = performance.now();
      requestAnimationFrame(cuadroLiquido);
    }
  }
}
addEventListener('hashchange', ponerVista);
// /profesional/ existe como página propia; desde acá se cambia sin recargar para no perder el escritorio
for (const a of $$('a[href="./profesional/"]'))
  a.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    location.hash = 'profesional';
  };
$('#a-jugar').onclick = () => {
  location.hash = '';
  ponerVista();
};

// ─── Escena. Unidad: 1 = 10 cm ───

// lo que usan módulos anteriores a este
Object.assign(app, { simple });
