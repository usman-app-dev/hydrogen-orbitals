import { radialExtent, radialFactor, polarFactor, azimuthalFactor, isValid } from "./hydrogen";
import { Color } from 'three';


export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateOrbitals(n: number, l: number, m: number, basis: 'real' | 'complex', dotCount: number, randomGenerator: () => number) {
  if (!isValid(n, l, m)) throw new Error('Invalid quantum numbers');
  const points = new Float32Array(dotCount * 3);
  const colors = new Float32Array(dotCount * 3);
  const radial_distribution = new TabulatedDistribution(0, radialExtent(n), 4096, r => (r ** 2) * radialFactor(n, l, r) ** 2);
  const polar_distribution = new TabulatedDistribution(0, Math.PI, 2048, theta => (polarFactor(l, Math.abs(m), Math.cos(theta)) ** 2) * Math.sin(theta) );
  const azimuthal_distribution = new TabulatedDistribution(0, 2 * Math.PI, 2048, phi => azimuthalFactor(basis, m, phi) ** 2);
  const orange = new Color().setHex(0xff8a3d);
  const blue = new Color().setHex(0x3da5ff);
  let color = new Color().setHSL(0, 0.9, 0.55);

  for (let i = 0; i < dotCount * 3; i += 3) {
    const r = radial_distribution.quantile(randomGenerator());
    const theta = polar_distribution.quantile(randomGenerator());
    const phi = azimuthal_distribution.quantile(randomGenerator());
    const isPositive: boolean = radialFactor(n, l, r) * polarFactor(l, Math.abs(m), Math.cos(theta)) * azimuthalFactor(basis, m , phi) >= 0;

    if (basis === 'real') {
      if (isPositive) {
        // orange
        colors[i] = orange.r;
        colors[i + 1] = orange.g;
        colors[i + 2] = orange.b;
      } else {
        // blue
        colors[i] = blue.r;
        colors[i + 1] = blue.g;
        colors[i + 2] = blue.b;
      }
    } else {
      const phase: number = m * phi + (isPositive ? 0 : Math.PI);
      const hue = phase / (2 * Math.PI);
      color = new Color().setHSL(hue, 0.9, 0.55);
      colors[i] = color.r;
      colors[i + 1] = color.g;
      colors[i + 2] = color.b;
    }

    const x = r * Math.sin(theta) * Math.cos(phi);
    const y = r * Math.sin(theta) * Math.sin(phi);
    const z = r * Math.cos(theta);

    points[i] = x;
    points[i + 1] = z;
    points[i + 2] = -y;
  }

  const extent = radial_distribution.quantile(0.995);
  const positions = points.map(x => x / extent)
  return { positions, colors, extent };
}

export class TabulatedDistribution {
  private min: number;
  private max: number;
  private count: number;
  private density: (n: number) => number;
  private gridValues: Float64Array;
  private cdf: Float64Array;

  constructor(min: number, max: number, count: number, density: (x: number) => number) {
    this.min = min;
    this.max = max;
    if (max <= min) throw new Error('max must be greater than min.');
    this.count = count; // Number of grid points.
    if (count < 2 || !Number.isInteger(count)) throw new Error('count must be positive integer at least 2.')
    this.density = density;
    this.gridValues = new Float64Array(count);
    this.cdf = new Float64Array(count);

    this.generateValues();
  }


  /**
   * Builds the lookup table that quantile() uses to turn a uniform random
   * number u into a sample x.
   *
   * - gridValues: `count` evenly spaced x values from min to max.
   * - cdf: the running total of probability up to each x (cdf[0] = 0).
   *
   * A density value is not a probability. It only
   * says how crowded the probability is at one point. The probability of
   * landing in a slice is the area under the curve over that slice.
   *
   * A slice has two ends with different heights.
   * Joining them with a straight line gives a trapezium, with area
   * ½ × (left height + right height) × width. This follows the curve much
   * more closely than using one end's height, and it is exact when the
   * density is a straight line.
   */
  private generateValues(): void {
    const step: number = (this.max - this.min) / (this.count - 1);

    let previousHeight: number = this.density(this.min);
    let currentX: number = 0;
    let runningTotal: number = 0;

    this.cdf[0] = 0;
    this.gridValues[0] = this.min;

    for (let i = 1; i < this.count; i++) {
      currentX = i * step + this.min;
      this.gridValues[i] = currentX;

      const height = this.density(currentX);
      const probability = (previousHeight + height) * step / 2;
      runningTotal += probability;
      this.cdf[i] = runningTotal;
      previousHeight = height;
    }

    if (!(runningTotal > 0)) throw new Error('Total area under the density must be greater than 0');

    // Normalise
    for (const [i, v] of this.cdf.entries()) {
      this.cdf[i] = v / runningTotal;
    }
  }

  public quantile(u: number): number {
    if (u === 0) return this.gridValues[0]!;
    let left: number = 0;
    let right: number = this.cdf.length - 1;

    while (left <= right) {
      const mid = Math.floor(left + (right - left) / 2);
      if ((u > this.cdf[mid - 1]!) && (u <= this.cdf[mid]!)) {
        const percentage = (u - this.cdf[mid - 1]!) / (this.cdf[mid]! - this.cdf[mid - 1]!);
        return (this.gridValues[mid - 1]! + percentage * (this.gridValues[mid]! - this.gridValues[mid - 1]!));
      } else if (this.cdf[mid]! < u) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    throw new Error('u must be between 0 and 1');
  }
}
