import type { Scene, Settings } from '../scene/scene';

const MAX_N = 6;

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`#${id} not found`);
  return element as T;
}

function fill(select: HTMLSelectElement, from: number, to: number, value = Number(select.value)): void {
  select.replaceChildren(
    ...Array.from({ length: to - from + 1 }, (_, i) => {
      const v = from + i;
      return new Option(String(v).replace('-', '−'), String(v));
    }),
  );
  select.value = String(Math.min(Math.max(value, from), to));
}

/** Wires the control panel to the scene. */
export function initControls(scene: Scene): void {
  const panel = byId('controls');
  const n = byId<HTMLSelectElement>('select-n');
  const l = byId<HTMLSelectElement>('select-l');
  const m = byId<HTMLSelectElement>('select-m');
  const count = byId<HTMLInputElement>('point-count');
  const size = byId<HTMLInputElement>('point-size');
  const brightness = byId<HTMLInputElement>('brightness');
  const autoRotate = byId<HTMLInputElement>('auto-rotate');
  const countValue = byId<HTMLOutputElement>('point-count-value');
  const sizeValue = byId<HTMLOutputElement>('point-size-value');
  const brightnessValue = byId<HTMLOutputElement>('brightness-value');

  const read = (): Settings => ({
    n: Number(n.value),
    l: Number(l.value),
    m: Number(m.value),
    basis: panel.querySelector<HTMLInputElement>('[name="basis"]:checked')?.value === 'complex' ? 'complex' : 'real',
    count: count.valueAsNumber,
    pointSize: size.valueAsNumber,
    brightness: brightness.valueAsNumber,
    autoRotate: autoRotate.checked,
  });

  const showValues = (): void => {
    countValue.value = count.valueAsNumber.toLocaleString();
    sizeValue.value = `${size.valueAsNumber.toFixed(1)}×`;
    brightnessValue.value = `${brightness.valueAsNumber.toFixed(2)}×`;
  };

  panel.addEventListener('input', (event) => {
    // Keep 0 ≤ l < n and −l ≤ m ≤ l.
    if (event.target === n) fill(l, 0, Number(n.value) - 1);
    if (event.target === n || event.target === l) fill(m, -Number(l.value), Number(l.value));
    showValues();
    // Resampling is slow, so the point count applies on release (see below), not while dragging.
    if (event.target !== count) scene.update(read());
  });
  count.addEventListener('change', () => scene.update(read()));

  // Start orbital.
  fill(n, 1, MAX_N, 3);
  fill(l, 0, 2, 2);
  fill(m, -2, 2, 0);
  showValues();
  scene.update(read());
}
