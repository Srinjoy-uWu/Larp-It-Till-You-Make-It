import * as THREE from 'three';

/**
 * Minimal Three.js foundation probe scene.
 * Proves the SceneManager can mount, animate, and cleanly dispose a Three.js
 * viewport before Stage B (the full 3D Bedroom Prologue) replaces it.
 */
export function createFoundationThreeScene({ container }) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090d1f);
  scene.fog = new THREE.FogExp2(0x090d1f, 0.08);

  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.set(0, 1.4, 5.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0x8899ff, 0.7);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0xf5a623, 28, 25);
  keyLight.position.set(3, 3.5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x7c5cff, 24, 25);
  rimLight.position.set(-4, 2, -2);
  scene.add(rimLight);

  const geometry = new THREE.IcosahedronGeometry(1.1, 1);
  const material = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.3,
    metalness: 0.65,
    wireframe: false
  });
  const centerpiece = new THREE.Mesh(geometry, material);
  centerpiece.position.y = 1.1;
  scene.add(centerpiece);

  const grid = new THREE.GridHelper(18, 18, 0x334155, 0x1e293b);
  scene.add(grid);

  let rafId = 0;
  let disposed = false;

  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  const animate = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    centerpiece.rotation.y += 0.008;
    centerpiece.rotation.x += 0.003;
    renderer.render(scene, camera);
  };
  animate();

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    }
  };
}
