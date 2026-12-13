export function laguerre(k: number, alpha: number, x: number): number {
  if (k === 0) return 1;

  let previous: number = 1;
  let current: number = 1 + alpha - x;
  for (let i = 1; i < k; i++) {
    const next: number = (1 / (i + 1)) * ((2 * i + 1 + alpha - x) * current - (i + alpha) * previous);
    previous = current;
    current = next;
  }

  return current;
}

export function associatedLegendre(l: number, m: number, x: number): number {
  // m >= 0
  let doubleFactorial: number = 1;
  if (m !== 0) {
    for (let i = 2 * m - 1; i > 1; i -= 2) {
      doubleFactorial *= i;
    }
  }

  // The case l = m.
  const polynomial: number = doubleFactorial * (1 - x ** 2) ** (m / 2);

  if (l === m) return polynomial;

  // Otherwise m < l.

  let previous: number = polynomial;
  let current: number = (2 * m + 1) * x * polynomial;

  for (let i = m + 2; i <= l; i++) {
    const next: number = (1 / (i - m)) * ((2 * i - 1) * x * current - (i + m - 1) * previous);
    previous = current;
    current = next;
  }

  return current;
}
