import { expect, test } from 'vitest';
import '../src/interfaz/avisos.js';
import { backtest, ema, nuevaVela, velas } from '../src/juegos/backtest.js';
import { ataque, llega, ponerIndice } from '../src/juegos/turnero.js';

test('mirar el futuro infla el resultado del backtest', () => {
  let infla = 0;
  for (let vuelta = 0; vuelta < 20; vuelta++) {
    for (let i = 0; i < 900; i++) nuevaVela();
    const atr = velas.map(v => Math.max(0.2, v.h - v.l));
    const [e1, e2] = [ema(21), ema(55)];
    if (backtest(true, e1, e2, atr).total > backtest(false, e1, e2, atr).total) infla++;
  }
  expect(infla).toBeGreaterThanOrEqual(18);
});

test('sin protección entran todos al mismo turno', () => {
  ponerIndice(false);
  for (let i = 0; i < 59; i++) llega(i);
  expect(ataque.anotados).toBe(59);
});

test('con protección entra uno solo y el resto rebota', () => {
  ponerIndice(true);
  for (let i = 0; i < 59; i++) llega(i);
  expect(ataque.anotados).toBe(1);
  expect(ataque.rebotes).toBe(58);
});
