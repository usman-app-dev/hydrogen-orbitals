import { associatedLegendre, laguerre } from "./special-functions";

export function radialWavefunction(n: number, l: number, r: number, a_0 = 1): number {
  const rho: number = 2 * r / (n * a_0);
  const prefactor: number = Math.sqrt(((2 / (n * a_0)) ** 3) * (factorial(n - l - 1)) / (2 * n * factorial(n + l)));
  const radial: number = prefactor * Math.exp(- rho / 2) * (rho ** l) * laguerre(n - l - 1, 2 * l + 1, rho);
  return radial;
}

function factorial(n: number): number {
  if (n < 0) throw new Error('Input must be postive.'); // Factorials aren't defined for negative numbers
  if (n === 0 || n === 1) return 1;

  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

export function radialFactor(n: number, l: number, r: number): number {
  return radialWavefunction(n, l, r);
}

export function polarFactor(l: number, m: number, x: number): number {
  return (associatedLegendre(l, m, x));
}

export function azimuthalFactor(basis: 'complex' | 'real', m: number, phi: number): number {
  if (basis === 'complex' || m === 0) return 1;

  if (m > 0) {
    return Math.cos(m * phi);
  } else {
    return Math.sin(Math.abs(m) * phi);
  }
}

// Expectation of r for a general state.
export function meanRadius(n: number, l: number, a_0 = 1): number {
  const expectationR: number = (a_0 / 2) * (3 * (n ** 2) - l * (l + 1));
  return expectationR;
}

// Energy in eV.
export function energy(n: number): number { return -13.605693 / (n ** 2)}

// A radius beyond which the probability is negligible (below about 10⁻⁸ of the peak)
export function radialExtent(n: number, a_0 = 1): number {return 2 * n * (n + 6) * a_0}

export function isValid(n: number, l: number, m: number): boolean {
  if (!(Number.isInteger(n) && n > 0)) return false;
  if (!Number.isInteger(l) || l < 0 || l > n - 1) return false;
  if (!Number.isInteger(m) || m < -l || m > l) return false;

  return true;
}
