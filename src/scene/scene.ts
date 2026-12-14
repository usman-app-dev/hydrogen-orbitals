import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mulberry32, TabulatedDistribution } from '../physics/sampling';
import { radialProbability } from '../physics/hydrogen';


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

    //////////////// *** Rotating orange cube of dots (particles) *** ////////////////
//     const count = 100_0;
//     const positions = new Float32Array(count * 3);
//     for (let i = 0; i < positions.length; i++) {
//       positions[i] = (Math.random() - 0.5) * 3;
//     }
//
//     const bufferGeometry = new THREE.BufferGeometry();
//     bufferGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
//
//     const material = new THREE.PointsMaterial({ color: 0xff8a3d, size: 0.01 });
//     material.transparent = true;
//     material.depthWrite = false;
//     material.blending = THREE.AdditiveBlending;
//
//     const mesh = new THREE.Points(bufferGeometry, material);
//
//     this.scene.add(mesh);

//////////////// *** 1s orbital *** ////////////////
    const randomGenerator = mulberry32(7);
    const dots = 100000;
    const points = new Float32Array(dots * 3);
    const radial_distribution = new TabulatedDistribution(0, 14, 4096, r => radialProbability(1, 0, r));
    const theta_distribution = new TabulatedDistribution(0, Math.PI, 2048, theta => Math.sin(theta));
    for (let i = 0; i < dots * 3; i += 3) {
      const r = radial_distribution.quantile(randomGenerator());
      const theta = theta_distribution.quantile(randomGenerator());
      const phi = randomGenerator() * 2 * Math.PI;

      const x = r * Math.sin(theta) * Math.cos(phi);
      const y = r * Math.sin(theta) * Math.sin(phi);
      const z = r * Math.cos(theta);

      points[i] = x;
      points[i + 1] = z;
      points[i + 2] = -y;
    }

    const bufferGeometry = new THREE.BufferGeometry();
    bufferGeometry.setAttribute('position', new THREE.BufferAttribute(points, 3));

    const material = new THREE.PointsMaterial({ color: 0xff8a3d, size: 0.01 });
    material.transparent = true;
    material.depthWrite = false;
    material.blending = THREE.AdditiveBlending;

    const mesh = new THREE.Points(bufferGeometry, material);

    this.scene.add(mesh);



    //////////////// *** Cameras *** ////////////////
    this.camera = new THREE.PerspectiveCamera(75, this.sizes.width / this.sizes.height, 0.1, 100);
    this.camera.position.z = 3;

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
