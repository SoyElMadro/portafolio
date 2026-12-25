import { $ } from '../comun.js';

// ─── Controles ───
// ── Sonido sintetizado, apagado hasta que lo prendan
export const son = {
  on: false,
  ctx: null
};
const tono = (f0, f1, d, tipo = 'sine', v = 0.16, en = 0) => {
  if (!son.on || !son.ctx) return;
  const c = son.ctx,
    t = c.currentTime + en,
    o = c.createOscillator(),
    a = c.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(v, t + 0.006);
  a.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(a).connect(c.destination);
  o.start(t);
  o.stop(t + d + 0.02);
};
const ruido = (d, f, v = 0.2, en = 0) => {
  if (!son.on || !son.ctx) return;
  const c = son.ctx,
    t = c.currentTime + en,
    b = c.createBuffer(1, c.sampleRate * d, c.sampleRate),
    x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2;
  const s = c.createBufferSource(),
    q = c.createBiquadFilter(),
    a = c.createGain();
  s.buffer = b;
  q.type = 'lowpass';
  q.frequency.setValueAtTime(f, t);
  q.frequency.exponentialRampToValueAtTime(120, t + d);
  a.gain.value = v;
  s.connect(q).connect(a).connect(c.destination);
  s.start(t);
};
const SUENA = {
  tecla: () => {
    ruido(0.035, 5200, 0.12);
    tono(210, 120, 0.04, 'square', 0.03);
  },
  cae: () => tono(900, 140, 0.75, 'sine', 0.12),
  splash: () => {
    ruido(0.7, 2600, 0.4);
    tono(150, 45, 0.45, 'sine', 0.35);
  },
  pop: () => tono(260 + Math.random() * 260, 760, 0.09, 'sine', 0.1),
  rebote: () => tono(620 + Math.random() * 500, 240, 0.1, 'triangle', 0.07),
  pum: () => {
    ruido(1.1, 1500, 0.55);
    tono(110, 28, 0.9, 'sine', 0.45);
  },
  ok: () => {
    tono(660, 660, 0.1, 'triangle', 0.14);
    tono(990, 990, 0.18, 'triangle', 0.14, 0.09);
  },
  mal: () => {
    tono(220, 90, 0.35, 'sawtooth', 0.12);
    ruido(0.2, 800, 0.2);
  },
  escudo: () => {
    tono(520, 1300, 0.16, 'triangle', 0.14);
  },
  click: () => tono(420, 560, 0.05, 'triangle', 0.09),
  logro: () => [523, 659, 784, 1047].forEach((f, i) => tono(f, f, 0.22, 'triangle', 0.11, i * 0.08)),
  trato: () =>
    [392, 523, 659, 784, 1047, 1319].forEach((f, i) => {
      tono(f, f, 0.5, 'triangle', 0.13, i * 0.1);
      tono(f / 2, f / 2, 0.5, 'sine', 0.1, i * 0.1);
    })
};
export const suena = n => {
  try {
    SUENA[n]();
  } catch {}
};
export const ponerSonido = v => {
  son.on = v;
  if (v) {
    son.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    son.ctx.resume();
    suena('ok');
  }
  for (const b of [$('#sonido'), $('#sonido2')]) b.setAttribute('aria-pressed', v);
  $('#sonido').setAttribute('aria-label', v ? 'Apagar el sonido' : 'Prender el sonido');
  $('#sonido2').textContent = v ? 'Con sonido' : 'Sin sonido';
};
$('#sonido').onclick = $('#sonido2').onclick = () => ponerSonido(!son.on);

// ── Carteles grandes y logros
