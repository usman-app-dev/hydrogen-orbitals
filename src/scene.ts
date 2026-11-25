import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/examples/jsm/Addons.js';

export class StarterScene {

  private readonly container: HTMLElement;
  private readonly sizes = { width: 0, height: 0 };
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly ambientLight: THREE.AmbientLight;
  private readonly directionalLight: THREE.DirectionalLight;

  constructor() {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.webgl');
    if (!canvas) throw new Error('Canvas "canvas.webgl" not found');
    this.canvas = canvas;

    this.container = canvas.parentElement as HTMLElement;
    this.sizes.width = this.container.clientWidth;
    this.sizes.height = this.container.clientHeight;

    this.scene = new THREE.Scene()

    //////////////// *** Lights *** ////////////////
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 1.6)
    this.directionalLight.position.set(3, 4, 5);

    //////////////// *** Cameras *** ////////////////
    this.camera = new THREE.PerspectiveCamera(40, this.sizes.width / this.sizes.height, 0.1, 100);

    //////////////// *** Controls *** ////////////////
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;

    //////////////// *** Renderer *** ////////////////
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setSize(this.sizes.width, this.sizes.height, false)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))


    this.scene.add(
      this.ambientLight,
      this.directionalLight
    );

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
