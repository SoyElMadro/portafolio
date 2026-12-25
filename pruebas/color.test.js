import { expect, test } from 'vitest';
import { aHex, aHsl, deHex, deHsl, lumin } from '../src/color.js';

test('pasa de código a RGB y vuelve', () => {
  expect(deHex('#41207c')).toEqual([65, 32, 124]);
  expect(aHex([65, 32, 124])).toBe('#41207c');
});

test('rechaza códigos incompletos', () => {
  expect(deHex('#412')).toBeNull();
  expect(deHex('hola')).toBeNull();
});

test('pasa a HSL y vuelve sin perder el color', () => {
  for (const rgb of [
    [217, 43, 24],
    [10, 86, 96],
    [250, 250, 250],
    [0, 0, 0]
  ]) {
    const vuelta = deHex(deHsl(...aHsl(rgb)));
    vuelta.forEach((v, i) => expect(Math.abs(v - rgb[i])).toBeLessThanOrEqual(1));
  }
});

test('la luminosidad va de negro a blanco', () => {
  expect(lumin([0, 0, 0])).toBe(0);
  expect(lumin([255, 255, 255])).toBeCloseTo(1);
});
