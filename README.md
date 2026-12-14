<!-- # Hydrogen Orbitals

A Three.js project that renders hydrogen orbitals, it represents where the electron is likely to be found for any $n, l, m$.

We draw a point cloud: dots are dense where the electron is likely to be found and sparse where it isn't. This is the "electron cloud" picture.

Each dot is a random position drawn with probability proportional to $\lvert\psi\rvert^2$. That's the Born rule: if you prepared 100,000 hydrogen atoms in the same state and measured each electron's position once, you'd get a cloud of points like this. Each dot is one simulated measurement.

- Nodes show up as dark gaps because few dots ever land there. You don't have to draw them.
- The brightness of a region (with additive blending in Step 9) reflects how much probability it holds.
- You never pick an arbitrary cutoff, as you would for an isosurface.

How do we generate points with density $\lvert\psi\rvert^2$?

Answer: Factorise and use inverse-transform sampling (what this project does).

Because $$p(r,\theta,\phi) = \underbrace{r^2R_{nl}^2}_{p(r)}\;\underbrace{\left[P_l^{\lvert m\rvert}(\cos\theta)\right]^2\sin\theta}_{p(\theta)}\;\underbrace{\Phi_m(\phi)^2}_{p(\phi)},$$

you can draw $r$, $\theta$ and $\phi$ independently, each from a 1D table. Every draw produces a point, the points are independent of each other, and the result is exact up to the resolution of the table. It's also fast: hundreds of thousands of points in milliseconds.

This method only works because hydrogen separates. A multi-electron atom wouldn't allow it.

# Hydrogen Atom Solution

The full hydrogen wavefunction is

$$\psi_{nlm}(r,\theta,\phi) = R_{nl}(r)\,Y_l^m(\theta,\phi)$$

The radial function (modern convention)
$$R_{nl}(r) = \sqrt{\left(\frac{2}{na_0}\right)^3 \frac{(n-l-1)!}{2n\,(n+l)!}}\; e^{-r/na_0}\left(\frac{2r}{na_0}\right)^{l} L_{n-l-1}^{(2l+1)}\!\left(\frac{2r}{na_0}\right)$$

Here $a_0$ is the Bohr radius, $n = 1, 2, 3, \dots$ and $l = 0, 1, \dots, n-1$.

- $e^{-r/na_0}$ makes the function decay at large $r$.
- $(2r/na_0)^l$ gives the behavior near the origin. This comes from the centrifugal barrier.
- $L_{n-l-1}^{(2l+1)}$ is a polynomial of degree $n-l-1$.


The spherical harmonics
$$Y_l^m(\theta,\phi) = (-1)^m\sqrt{\frac{2l+1}{4\pi}\,\frac{(l-m)!}{(l+m)!}}\;P_l^m(\cos\theta)\,e^{im\phi}$$

This formula is for $m \ge 0$. Negative $m$ comes from

$$Y_l^{-m} = (-1)^m\,\big(Y_l^m\big)^*$$

The associated Legendre functions are built from the ordinary Legendre polynomials:

$$P_l^m(x) = (1-x^2)^{m/2}\,\frac{d^m}{dx^m}P_l(x), \qquad P_l(x) = \frac{1}{2^l\,l!}\frac{d^l}{dx^l}(x^2-1)^l$$

- $e^{im\phi}$ carries the $z$-component of angular momentum, $L_z = m\hbar$. Requiring the function to be single-valued forces $m$ to be an integer.
- $P_l^m(\cos\theta)$ sets the shape in $\theta$. It has $l - |m|$ nodes in $\theta$ (cones), and the $\phi$ part gives $|m|$ nodal planes in the real combinations.
- The square root normalizes $Y_l^m$ over the sphere: $\int |Y_l^m|^2 \sin\theta\, d\theta\, d\phi = 1$.

The full wavefunction

Putting the two parts together:

$$\psi_{nlm}(r,\theta,\phi) = \sqrt{\left(\frac{2}{na_0}\right)^3 \frac{(n-l-1)!}{2n\,(n+l)!}}\;\sqrt{\frac{2l+1}{4\pi}\,\frac{(l-m)!}{(l+m)!}}\;(-1)^m\, e^{-r/na_0}\left(\frac{2r}{na_0}\right)^{l} L_{n-l-1}^{(2l+1)}\!\left(\frac{2r}{na_0}\right) P_l^m(\cos\theta)\,e^{im\phi}$$

The quantum numbers run over $n = 1, 2, 3,\dots$, then $l = 0,\dots,n-1$, then $m = -l,\dots,l$. These states are orthonormal:

$$\int \psi_{nlm}^*\,\psi_{n'l'm'}\; r^2\sin\theta\,dr\,d\theta\,d\phi = \delta_{nn'}\delta_{ll'}\delta_{mm'}$$

The energy depends only on $n$: $E_n = -13.6\text{ eV}/n^2$. So each level has $n^2$ degenerate states. -->

# Hydrogen Orbitals

A Three.js viewer that shows where the electron in a hydrogen atom is likely to be, for any state $n, l, m$ (the app goes up to $n = 7$).

## What you are looking at

The orbital is drawn as a cloud of points. Each point is a random position drawn with probability density $\lvert\psi\rvert^2$ (the Born rule). Think of each dot as one measurement of the electron's position, taken on a fresh atom prepared in the same state. Dots are dense where the electron is likely to be and sparse where it is not.

- **Nodes draw themselves.** $\psi = 0$ on a node, so no points land there and it appears as a gap.
- **Brightness adds up along your line of sight.** Points are blended additively, so each pixel shows all the probability in front of and behind it. Outer shells can hide the inner radial nodes. The cutaway view removes the near half of the cloud to reveal them.
- **No arbitrary cut-off.** Unlike an isosurface, the picture does not depend on a chosen threshold.

**Colours** show the sign or phase of $\psi$:

- Real basis: orange where $\psi > 0$, blue where $\psi < 0$.
- Complex basis: the hue is the phase of $\psi$, which goes $m$ times around the colour wheel as you circle the $z$ axis.

## How the points are generated

In spherical coordinates the volume element is $dV = r^2\sin\theta\,dr\,d\theta\,d\phi$. So the probability density over $(r, \theta, \phi)$ is $\lvert\psi\rvert^2 r^2\sin\theta$, and for hydrogen it splits into three independent factors:

$$p(r,\theta,\phi) \;\propto\; \underbrace{r^2 R_{nl}(r)^2}_{p(r)} \;\cdot\; \underbrace{P_l^{\lvert m\rvert}(\cos\theta)^2\sin\theta}_{p(\theta)} \;\cdot\; \underbrace{\lvert\Phi_m(\phi)\rvert^2}_{p(\phi)}$$

So $r$, $\theta$ and $\phi$ can each be drawn on their own, from a 1D distribution, by **inverse-transform sampling**:

1. Evaluate the density on a fine grid and accumulate it into a cumulative distribution $F$ that runs from 0 to 1.
2. Draw $u$ uniformly from $[0, 1)$.
3. Find the $x$ where $F(x) = u$, using binary search and linear interpolation.

Every draw gives a point, and the points are independent. The result is exact up to the grid resolution, with no rejection sampling and no Markov chains.

The two extra factors matter. Without $r^2$, the cloud collapses toward the nucleus. If you draw $\theta$ uniformly instead of with weight $\sin\theta$, points pile up at the poles.

**Why this works:** hydrogen has one electron in a spherically symmetric potential, which makes $\psi$ a product of separate $r$, $\theta$ and $\phi$ parts. Hydrogen-like ions (He⁺, Li²⁺) separate in the same way. In a many-electron atom, the exact wavefunction depends on all the electrons at once and does not separate.

## The wavefunctions

**Units.** Lengths are in Bohr radii, $a_0 \approx 0.529$ Å. The code uses atomic units, so $a_0 = 1$.

**Quantum numbers.** $n = 1, 2, 3, \dots$, then $l = 0, \dots, n-1$, then $m = -l, \dots, l$.

$$\psi_{nlm}(r,\theta,\phi) = R_{nl}(r)\,Y(\theta,\phi)$$

### Radial part

With $\rho = 2r/(n a_0)$:

$$R_{nl}(r) = \sqrt{\left(\frac{2}{n a_0}\right)^3 \frac{(n-l-1)!}{2n\,(n+l)!}}\; e^{-\rho/2}\,\rho^l\, L_{n-l-1}^{(2l+1)}(\rho)$$

- $e^{-\rho/2}$ makes $R$ decay far from the nucleus.
- $\rho^l$ keeps the electron away from the nucleus when $l > 0$ (the centrifugal barrier).
- $L_{n-l-1}^{(2l+1)}$ is a generalised Laguerre polynomial of degree $n-l-1$, giving $n-l-1$ radial nodes. This is the modern convention, where $L_1^{(\alpha)}(x) = 1 + \alpha - x$. Older texts use a different one, which needs a different prefactor.

### Angular part

$$Y(\theta,\phi) = N_{l\lvert m\rvert}\;P_l^{\lvert m\rvert}(\cos\theta)\;\Phi_m(\phi), \qquad N_{l\lvert m\rvert} = \sqrt{\frac{2l+1}{4\pi}\,\frac{(l-\lvert m\rvert)!}{(l+\lvert m\rvert)!}}$$

The associated Legendre functions are defined for $m \ge 0$ as

$$P_l^m(x) = (1-x^2)^{m/2}\,\frac{d^m}{dx^m}P_l(x), \qquad P_l(x) = \frac{1}{2^l\,l!}\,\frac{d^l}{dx^l}(x^2-1)^l$$

The app offers two choices of $\Phi_m$:

| Basis | $\Phi_m(\phi)$ | $p(\phi)$ | Shape |
|---|---|---|---|
| **Complex**: $Y_l^m$, states with $L_z = m\hbar$ | $e^{im\phi}$ | uniform | rings and doughnuts around $z$ |
| **Real**: $p_x$, $d_{xy}$, $d_{z^2}$, … | $\sqrt2\cos(m\phi)$ if $m>0$<br>$1$ if $m=0$<br>$\sqrt2\sin(\lvert m\rvert\phi)$ if $m<0$ | $\Phi_m^2$ | lobes, with $\lvert m\rvert$ nodal planes through $z$ |

Energy: $E_n = -13.6\text{ eV}/n^2$ (the code uses $-13.605693$ eV). It depends only on $n$, so each level holds $n^2$ states, or $2n^2$ with spin. 

## Computing the polynomials: three-term recurrences
 
The explicit formulas for $L_k^{(\alpha)}$ and $P_l^m$ contain large factorials and alternating sums that nearly cancel, which wastes precision. A better way is a **three-term recurrence**: start from the first two members of the family, then build each next one from the two before it. This is accurate, needs no factorials and costs only $k$ steps. It works because both families are built from orthogonal polynomials, and every family of orthogonal polynomials obeys such a recurrence.
 
**Generalised Laguerre** (step up in degree $k$; $\alpha$ fixed):
 
$$L_0^{(\alpha)}(x) = 1, \qquad L_1^{(\alpha)}(x) = 1 + \alpha - x$$
 
$$(k+1)\,L_{k+1}^{(\alpha)}(x) = (2k+1+\alpha-x)\,L_k^{(\alpha)}(x) - (k+\alpha)\,L_{k-1}^{(\alpha)}(x)$$
 
**Associated Legendre** (step up in $l$; $m \ge 0$ fixed):
 
$$P_m^m(x) = (2m-1)!!\,(1-x^2)^{m/2}, \qquad P_{m+1}^m(x) = (2m+1)\,x\,P_m^m(x)$$
 
$$(l-m)\,P_l^m(x) = (2l-1)\,x\,P_{l-1}^m(x) - (l+m-1)\,P_{l-2}^m(x)$$
 
Here $(2m-1)!! = 1 \cdot 3 \cdot 5 \cdots (2m-1)$, and it equals 1 when $m = 0$. The starting value has no $(-1)^m$, which matches the sign convention above.
 
**Worked examples**
 
- $L_2^{(0)}(1)$: $L_0 = 1$ and $L_1 = 0$, so $2L_2 = 2\cdot 0 - 1\cdot 1$, which gives $L_2 = -0.5$.
- $P_2^0(0.5)$: $P_0^0 = 1$ and $P_1^0 = 0.5$, so $2P_2^0 = 3 \cdot 0.5 \cdot 0.5 - 1 \cdot 1$, which gives $P_2^0 = -0.125$.
 
In the code, these are `laguerre` and `associatedLegendre` in `src/physics/special.ts`.

## How the sampler works

> **In one sentence:** It uses the probability *first*, to decide where each point goes.

### The idea, with three slots

Suppose the electron could only be found at three distances:

| r           | 1   | 2   | 3   |
|-------------|-----|-----|-----|
| probability | 0.2 | 0.5 | 0.3 |

**1. Build the running total (once).** Lay the probabilities end to end along a line
from 0 to 1, so each distance gets a piece as long as its probability:

```
0 ──r=1── 0.2 ──────r=2────── 0.7 ────r=3──── 1
```

This running total (0.2, 0.7, 1.0) is the **CDF**, the cumulative distribution function.

**2. Pick a slot (for every point).** Draw a uniform random number `u` in [0, 1) and see
which piece it lands in:

| u    | lands in     | sample |
|------|--------------|--------|
| 0.15 | first piece  | r = 1  |
| 0.43 | second piece | r = 2  |
| 0.91 | third piece  | r = 3  |

`u` is equally likely to land anywhere on the line, and r = 2 owns half of it, so r = 2
comes out half the time, which is exactly its probability. The probability's only job
is to set the length of each piece.

### What the code does

It's the same idea, with thousands of tiny pieces instead of three.

**Once per orbital**, build one `TabulatedDistribution` per coordinate:

- **r**: density r² · R_nl(r)², 4096 table points
- **θ**: density P_l^|m|(cos θ)² · sin θ, 2048 table points
- **φ**: density Φ_m(φ)² in the real basis with m ≠ 0. Otherwise φ is uniform and
  needs no table.

To build each table, evaluate the density on an even grid, keep a running total
(trapezoid rule), then divide by the last value so the total ends at exactly 1.

**For each of the N points:**

1. Draw `u` and find which piece it lands in. That gives **r**.
2. Draw another `u` to get **θ**.
3. Draw another `u` to get **φ**.
4. Convert to x, y, z and plot.

Nothing is calculated after a point is made, and nothing is thrown away: N draws give
N dots.

### Finding the piece: binary search + interpolation

`quantile(u)` does the lookup:

- **Binary search** finds the two neighbouring table entries where
  `cdf[lo] < u ≤ cdf[hi]`. The running total only ever goes up, so each check rules
  out half the table. That's 12 checks for 4096 entries.
- **Linear interpolation** places the sample *between* those two grid points, in
  proportion to where `u` falls between `cdf[lo]` and `cdf[hi]`. Without it, every
  sample would snap to a grid point and the cloud would show visible layers.