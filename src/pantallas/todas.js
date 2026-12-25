import { app } from '../app.js';
import { quant } from './monitor.js';
import { terminal } from '../juegos/turnero.js';
import { panel } from '../juegos/esquivar.js';
import { celu } from '../juegos/mercado.js';

export const P = {
  quant,
  terminal,
  panel,
  celu
};
export const pintar = p => {
  p.g.save();
  p.dibujar(p.g, p.w, p.h);
  p.g.restore();
  p.sucia = false;
  if (p.tex) p.tex.needsUpdate = true;
};

// lo que usan módulos anteriores a este
Object.assign(app, { P });
