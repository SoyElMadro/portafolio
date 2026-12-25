// ─── Botones de "Contacto": los que están vacíos no aparecen ───
export const CONTACTO = {
  mail: 'madronalgonzalo06@gmail.com',
  whatsapp: '',
  linkedin: 'https://www.linkedin.com/in/madro'
};
// whatsapp: solo números, con 549 adelante
export const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const tactil = matchMedia('(pointer:coarse)').matches;
export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = t => t * t * (3 - 2 * t);
export const C = {
  tinta: '#1c100e',
  panel: '#2b1a17',
  linea: '#4a312c',
  blanco: '#fff',
  tenue: '#c9aaa4',
  hielo: '#a9e2ff',
  rojo: '#ff6a55',
  sube: '#a9e2ff'
};
export const MONO = '"JetBrains Mono",monospace',
  SANS = '"Instrument Sans",sans-serif',
  TIT = '"Darker Grotesque",sans-serif';
for (const [k, texto, href] of [
  ['linkedin', 'LinkedIn', ''],
  ['whatsapp', 'WhatsApp', 'https://wa.me/'],
  ['mail', 'Mail', 'mailto:']
])
  if (CONTACTO[k]) {
    const a = document.createElement('a');
    a.className = 'boton';
    a.href = href + CONTACTO[k];
    a.textContent = k === 'mail' ? CONTACTO[k] : texto;
    $('#vias').prepend(a);
  }
const relojBA = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23'
});
export const horaBA = () => relojBA.format(new Date());
