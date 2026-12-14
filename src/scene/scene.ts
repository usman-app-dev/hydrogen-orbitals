import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { generateOrbitals, mulberry32 } from '../physics/sampling';
import vertexShader from '../shaders/vertex.glsl';
import fragmentShader from '../shaders/fragment.glsl';

export interface Settings {
  n: number;
  l: number;
  m: number;
  basis: 'real' | 'complex';
  count: number;
  pointSize: number;
  brightness: number;
  autoRotate: boolean;
}

const BASE_SIZE = 3.5;
const BASE_BRIGHTNESS = 0.36;

export class Scene {

  private readonly container: HTMLElement;
  private readonly sizes = { width: 0, height: 0 };
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly points: THREE.Points;
  private readonly uniforms = {
    uSize: { value: BASE_SIZE },
    uBrightness: { value: BASE_BRIGHTNESS },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };
  private orbitalKey = '';

  constructor() {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.webgl');
    if (!canvas) throw new Error('Canvas "canvas.webgl" not found');
    this.canvas = canvas;

    this.container = canvas.parentElement as HTMLElement;
    this.sizes.width = this.container.clientWidth;
    this.sizes.height = this.container.clientHeight;

    this.scene = new THREE.Scene()

    // Geometry is filled in by update().
    const material = new THREE.ShaderMaterial({
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(new THREE.BufferGeometry(), material);
    this.scene.add(this.points);

    //////////////// *** Cameras *** ////////////////
    this.camera = new THREE.PerspectiveCamera(75, this.sizes.width / this.sizes.height, 0.1, 100);
    this.camera.position.z = 2;
    this.camera.position.applyAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-15));

    //////////////// *** Controls *** ////////////////
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;

    //////////////// *** Renderer *** ////////////////
    this.renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true });
    this.renderer.setSize(this.sizes.width, this.sizes.height, false)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // window.addEventListener('resize', this.onResize);
    new ResizeObserver(this.onResize).observe(this.container);
    this.tick();
  }

  //////////////// *** Settings *** ////////////////
  /** Applies settings. Points are only resampled when the orbital or point count changes. */
  public update(s: Settings): void {
    const key = [s.n, s.l, s.m, s.basis, s.count].join();
    if (key !== this.orbitalKey) {
      this.orbitalKey = key;
      const { positions, colors } = generateOrbitals(s.n, s.l, s.m, s.basis, s.count, mulberry32(7));
      this.points.geometry.dispose();
      this.points.geometry = new THREE.BufferGeometry()
        .setAttribute('position', new THREE.BufferAttribute(positions, 3))
        .setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    }

    this.uniforms.uSize.value = BASE_SIZE * s.pointSize;
    this.uniforms.uBrightness.value = BASE_BRIGHTNESS * Math.sqrt(60000 / s.count) * s.brightness;
    this.controls.autoRotate = s.autoRotate;
  }

  //////////////// *** Resize *** ////////////////
  private readonly onResize = (): void => {
    this.sizes.width = this.container.clientWidth;
    this.sizes.height = this.container.clientHeight;

    this.camera.aspect = this.sizes.width / this.sizes.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.sizes.width, this.sizes.height, false);
  };

  //////////////// *** Animate *** ////////////////
  private readonly tick = (): void => {
    // Update controls
    this.controls.update();

    // Render
    this.renderer.render(this.scene, this.camera);

    // Call tick again on the next frame
    window.requestAnimationFrame(this.tick);
  };
}
