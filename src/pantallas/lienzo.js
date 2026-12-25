import { C, SANS } from '../comun.js';

// ─── Pantallas: cada una es un canvas 2D que después se usa como textura ───
export const estado = {
  bug: true,
  fase: 0,
  cat: '',
  noche: false,
  seccion: 0
};
export const pantalla = (w, h, dibujar) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return {
    cv,
    g: cv.getContext('2d'),
    w,
    h,
    dibujar,
    sucia: true
  };
};
export const texto = (g, s, x, y, tam, color = C.blanco, peso = 500, fam = SANS, al = 'left') => {
  g.font = `${peso} ${tam}px ${fam}`;
  g.fillStyle = color;
  g.textAlign = al;
  g.textBaseline = 'alphabetic';
  g.fillText(s, x, y);
};
export const caja = (g, x, y, w, h, r, color) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
export const parrafo = (g, s, x, y, ancho, tam, alto, color, peso = 500) => {
  g.font = `${peso} ${tam}px ${SANS}`;
  let l = '';
  for (const p of s.split(' ')) {
    if (g.measureText(l + p).width > ancho) {
      texto(g, l, x, y, tam, color, peso);
      y += alto;
      l = '';
    }
    l += p + ' ';
  }
  texto(g, l, x, y, tam, color, peso);
  return y + alto;
};
