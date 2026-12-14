import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { generateOrbitals, mulberry32 } from '../physics/sampling';

export class Scene {

  private readonly container: HTMLElement;
  private readonly sizes = { width: 0, height: 0 };
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;

  constructor() {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.webgl');
    if (!canvas) throw new Error('Canvas "canvas.webgl" not found');
    this.canvas = canvas;

    this.container = canvas.parentElement as HTMLElement;
    this.sizes.width = this.container.clientWidth;
    this.sizes.height = this.container.clientHeight;

    this.scene = new THREE.Scene()

    const bufferGeometry = new THREE.BufferGeometry();
    const { positions, colors } = generateOrbitals(2, 1, 0, 'complex', 30000, mulberry32(7));
    bufferGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    bufferGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({ vertexColors: true, size: 0.005 });
    material.transparent = true;
    material.depthWrite = false;
    material.blending = THREE.AdditiveBlending;

    const mesh = new THREE.Points(bufferGeometry, material);

    this.scene.add(mesh);

    //////////////// *** Cameras *** ////////////////
    this.camera = new THREE.PerspectiveCamera(75, this.sizes.width / this.sizes.height, 0.1, 100);
    this.camera.position.z = 2;

    //////////////// *** Controls *** ////////////////
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.autoRotate = true;

    //////////////// *** Renderer *** ////////////////
    this.renderer = new THREE.WebGLRenderer({ canvas: canvas });
    this.renderer.setSize(this.sizes.width, this.sizes.height, false)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // window.addEventListener('resize', this.onResize);
    new ResizeObserver(this.onResize).observe(this.container);
    this.tick();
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
