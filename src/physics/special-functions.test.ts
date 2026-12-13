import { test, expect, describe } from 'vitest';
import { associatedLegendre, laguerre } from './special-functions';


describe('Special Functions', () => {
  test('laguerre: k = 2, alpha = 0, x = 1', () => {
    expect(laguerre(2, 0, 1)).toBe(-0.5);
  })

  test('associatedLegendre: l = 2, m = 0, x = 0.5', () => {
    expect(associatedLegendre(2, 0, 0.5)).toBe(-0.125);
  })

  test('associatedLegendre: l = 1, m = 1, x = 0', () => {
    expect(associatedLegendre(1, 1, 0)).toBe(1.0);
  })

  test('associatedLegendre: l = 2, m = 2, x = 0', () => {
    expect(associatedLegendre(2, 2, 0)).toBe(3.0);
  })
})
