import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Generates a realistic glowing night-city skyline canvas texture for the bedroom window.
 */
function createCityWindowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep navy-to-purple twilight sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#040714');
  grad.addColorStop(0.55, '#0e1635');
  grad.addColorStop(1, '#261a47');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle stars
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 65; i++) {
    const sx = (i * 79) % 512;
    const sy = (i * 43) % 230;
    const r = i % 5 === 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing crescent-ish moon
  const moonGrad = ctx.createRadialGradient(390, 96, 8, 390, 96, 52);
  moonGrad.addColorStop(0, 'rgba(248, 250, 252, 0.95)');
  moonGrad.addColorStop(0.35, 'rgba(199, 210, 254, 0.35)');
  moonGrad.addColorStop(1, 'rgba(199, 210, 254, 0)');
  ctx.fillStyle = moonGrad;
  ctx.fillRect(320, 30, 140, 140);

  // Distant skyscraper silhouettes
  const buildings = [
    [0, 280, 62, 232],
    [54, 210, 74, 302],
    [120, 250, 58, 262],
    [170, 165, 86, 347],
    [248, 235, 70, 277],
    [310, 190, 82, 322],
    [384, 260, 64, 252],
    [440, 215, 72, 297]
  ];

  for (const [bx, by, bw, bh] of buildings) {
    ctx.fillStyle = '#070b18';
    ctx.fillRect(bx, by, bw, bh);

    // Lit city windows
    for (let wy = by + 12; wy < 496; wy += 16) {
      for (let wx = bx + 8; wx < bx + bw - 10; wx += 14) {
        const hash = (wx * 13 + wy * 7) % 11;
        if (hash < 4) {
          ctx.fillStyle = hash === 0 ? '#f5a623' : hash === 1 ? '#fde68a' : '#7dd3fc';
          ctx.fillRect(wx, wy, 6, 8);
        }
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates a dynamic monitor canvas texture that updates during the Prologue.
 */
function createMonitorCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');

  const drawState = (mode) => {
    const grad = ctx.createLinearGradient(0, 0, 512, 300);
    if (mode === 'init') {
      grad.addColorStop(0, '#0c1838');
      grad.addColorStop(1, '#2a1654');
    } else {
      grad.addColorStop(0, '#081024');
      grad.addColorStop(1, '#121d3b');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 300);

    // Subtle scanlines
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < 300; y += 6) {
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.textAlign = 'center';
    if (mode === 'idle') {
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('LARP OS v0.1', 256, 128);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px monospace';
      ctx.fillText('AURA: 0  |  SKILLS: 0  |  REP: 0', 256, 166);
      ctx.fillStyle = '#f5a623';
      ctx.font = '13px monospace';
      ctx.fillText('WAITING FOR INPUT_', 256, 206);
    } else if (mode === 'chat') {
      ctx.fillStyle = '#7c5cff';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('AI ASSISTANT // ONLINE', 256, 56);
      ctx.strokeStyle = 'rgba(124,92,255,0.45)';
      ctx.strokeRect(42, 76, 428, 178);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '15px monospace';
      ctx.fillText('> Initializing dialogue stream...', 256, 152);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('BUILD SOMETHING REAL.', 256, 188);
    } else if (mode === 'init') {
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('PROJECT INITIALIZED', 256, 134);
      ctx.fillStyle = '#f5a623';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('LARP IT TILL YOU MAKE IT', 256, 178);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '13px monospace';
      ctx.fillText('ENTERING WORLD...', 256, 218);
    }
  };

  drawState('idle');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return {
    texture,
    setMode(mode) {
      drawState(mode);
      texture.needsUpdate = true;
    }
  };
}

/**
 * Builds and manages the realistic 3D nighttime bedroom environment for Stage B.
 */
export class BedroomScene {
  constructor(container) {
    this.container = container;
    this.disposed = false;
    this.rafId = 0;
    this.ambientGlowEnabled = true;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060914);
    this.scene.fog = new THREE.FogExp2(0x060914, 0.065);

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 60);
    // Hero menu framing: shows bed, window city view, desk, lamp, and glowing monitor
    this.camera.position.set(2.9, 2.15, 4.35);
    this.cameraTarget = new THREE.Vector3(-0.35, 1.15, -1.2);
    this.camera.lookAt(this.cameraTarget);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    container.appendChild(this.renderer.domElement);

    this.monitorDisplay = createMonitorCanvas();
    this.windowTexture = createCityWindowTexture();

    this.buildLights();
    this.buildRoom();
    this.buildDeskArea();
    this.buildBedAndDecor();
    this.buildFloatingDust();

    this.onResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.onResize);

    this.clock = new THREE.Clock();
    this.animate();
  }

  buildLights() {
    // Cool ambient moonlight fill
    const hemi = new THREE.HemisphereLight(0x4f68c9, 0x161224, 0.65);
    this.scene.add(hemi);

    // Moonlight beam from the city window
    const moonLight = new THREE.DirectionalLight(0x8aa8ff, 1.05);
    moonLight.position.set(-2.5, 3.2, -3.5);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(moonLight);

    // Warm amber desk lamp light
    this.lampLight = new THREE.PointLight(0xf5a623, 8.5, 9, 1.8);
    this.lampLight.position.set(-1.35, 1.48, -1.65);
    this.lampLight.castShadow = true;
    this.scene.add(this.lampLight);

    // Subtle purple wall accent / PC glow
    this.purpleLight = new THREE.PointLight(0x7c5cff, 5.2, 8, 1.7);
    this.purpleLight.position.set(0.6, 1.75, -1.7);
    this.scene.add(this.purpleLight);

    // Dynamic monitor screen light (ramps up dramatically on PROJECT INITIALIZED)
    this.monitorLight = new THREE.PointLight(0x38bdf8, 4.2, 7.5, 1.6);
    this.monitorLight.position.set(-0.35, 1.38, -1.45);
    this.scene.add(this.monitorLight);
  }

  buildRoom() {
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1a1e2e, roughness: 0.78, metalness: 0.08 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Cozy area rug under desk/chair
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.025, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x222038, roughness: 0.95 })
    );
    rug.position.set(-0.2, 0.012, -0.45);
    rug.receiveShadow = true;
    this.scene.add(rug);

    // Walls (deep slate navy)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x141a2e, roughness: 0.9 });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.2), wallMat);
    backWall.position.set(0, 2.6, -2.55);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.2), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-4.2, 2.6, 1.5);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    // Glowing LED strip behind the desk along baseboard
    this.ledStripMat = new THREE.MeshBasicMaterial({ color: 0x7c5cff });
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.035, 0.04), this.ledStripMat);
    ledStrip.position.set(-0.35, 0.88, -2.5);
    this.scene.add(ledStrip);

    // Nighttime City Window on back wall (right side)
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 });
    const winGroup = new THREE.Group();
    winGroup.position.set(2.0, 2.15, -2.5);

    const winPane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 1.85),
      new THREE.MeshBasicMaterial({ map: this.windowTexture })
    );
    winGroup.add(winPane);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.1, 0.12), frameMat);
    topBar.position.set(0, 0.95, 0.04);
    const botBar = topBar.clone();
    botBar.position.y = -0.95;
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.0, 0.12), frameMat);
    leftBar.position.set(-1.17, 0, 0.04);
    const rightBar = leftBar.clone();
    rightBar.position.x = 1.17;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.9, 0.08), frameMat);
    mullion.position.set(0, 0, 0.05);
    winGroup.add(topBar, botBar, leftBar, rightBar, mullion);
    this.scene.add(winGroup);
  }

  buildDeskArea() {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.58, metalness: 0.1 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.8 });

    // Desk top & legs
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.09, 1.05), woodMat);
    deskTop.position.set(-0.35, 0.86, -1.9);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    this.scene.add(deskTop);

    for (const lx of [-1.45, 0.75]) {
      for (const lz of [-2.28, -1.52]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.86, 0.07), metalMat);
        leg.position.set(lx, 0.43, lz);
        leg.castShadow = true;
        this.scene.add(leg);
      }
    }

    // Monitor stand + bezel + glowing screen
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.24), metalMat);
    standBase.position.set(-0.35, 0.92, -2.08);
    const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.36, 0.06), metalMat);
    standNeck.position.set(-0.35, 1.1, -2.14);
    this.scene.add(standBase, standNeck);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.7, 0.05), metalMat);
    bezel.position.set(-0.35, 1.4, -2.08);
    bezel.castShadow = true;
    this.scene.add(bezel);

    this.screenMat = new THREE.MeshBasicMaterial({ map: this.monitorDisplay.texture });
    this.screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.09, 0.62), this.screenMat);
    this.screenMesh.position.set(-0.35, 1.4, -2.05);
    this.scene.add(this.screenMesh);

    // Keyboard & mouse
    const keyboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.025, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })
    );
    keyboard.position.set(-0.38, 0.92, -1.68);
    this.scene.add(keyboard);

    const mouse = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.03, 0.11),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35 })
    );
    mouse.position.set(0.08, 0.92, -1.68);
    this.scene.add(mouse);

    // Warm Amber Desk Lamp
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 16), metalMat);
    lampBase.position.set(-1.35, 0.925, -1.85);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 10), metalMat);
    lampStem.position.set(-1.35, 1.2, -1.85);
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.22, 18, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xf5a623,
        emissive: 0xd97706,
        emissiveIntensity: 0.7,
        side: THREE.DoubleSide
      })
    );
    lampShade.position.set(-1.3, 1.49, -1.78);
    lampShade.rotation.z = -0.25;
    this.scene.add(lampBase, lampStem, lampShade);

    // Ergonomic desk chair (slightly turned for lived-in feel)
    const chairGroup = new THREE.Group();
    chairGroup.position.set(-0.28, 0, -0.78);
    chairGroup.rotation.y = 0.24;

    const chairMat = new THREE.MeshStandardMaterial({ color: 0x1e2538, roughness: 0.7 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.6), chairMat);
    seat.position.y = 0.52;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.85, 0.09), chairMat);
    back.position.set(0, 0.96, 0.26);
    back.castShadow = true;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 12), metalMat);
    stem.position.y = 0.26;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.05, 5), metalMat);
    base.position.y = 0.05;
    chairGroup.add(seat, back, stem, base);
    this.scene.add(chairGroup);

    // Coffee mug detail
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.045, 0.11, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    mug.position.set(0.5, 0.96, -1.72);
    this.scene.add(mug);
  }

  buildBedAndDecor() {
    // Bed positioned along left wall
    const bedFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.38, 2.75),
      new THREE.MeshStandardMaterial({ color: 0x2a2438, roughness: 0.8 })
    );
    bedFrame.position.set(-3.1, 0.19, 0.45);
    bedFrame.castShadow = true;
    bedFrame.receiveShadow = true;
    this.scene.add(bedFrame);

    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.24, 2.62),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 })
    );
    mattress.position.set(-3.1, 0.48, 0.45);
    mattress.castShadow = true;
    this.scene.add(mattress);

    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(1.66, 0.26, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.88 })
    );
    blanket.position.set(-3.1, 0.5, 0.82);
    blanket.castShadow = true;
    this.scene.add(blanket);

    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.16, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.92 })
    );
    pillow.position.set(-3.1, 0.65, -0.56);
    pillow.castShadow = true;
    this.scene.add(pillow);

    // Minimalist wall poster
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x1e1b4b, emissive: 0x312e81, emissiveIntensity: 0.25 })
    );
    poster.position.set(-2.55, 2.1, -2.52);
    this.scene.add(poster);

    // Small shelf & books
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.06, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.6 })
    );
    shelf.position.set(-0.35, 2.38, -2.42);
    this.scene.add(shelf);

    const bookColors = [0x38bdf8, 0xf5a623, 0x8b5cf6, 0x4ade80];
    bookColors.forEach((color, idx) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.28 + (idx % 2) * 0.06, 0.18),
        new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
      );
      book.position.set(-0.8 + idx * 0.1, 2.55, -2.42);
      this.scene.add(book);
    });
  }

  buildFloatingDust() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 1] = 0.4 + Math.random() * 2.8;
      positions[i * 3 + 2] = -2.2 + Math.random() * 4.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xc7d2fe,
      size: 0.025,
      transparent: true,
      opacity: 0.5
    });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
  }

  setMonitorMode(mode) {
    this.monitorDisplay.setMode(mode);
  }

  setAmbientGlow(enabled) {
    this.ambientGlowEnabled = enabled;
    this.purpleLight.intensity = enabled ? 5.2 : 1.0;
    this.ledStripMat.color.setHex(enabled ? 0x7c5cff : 0x1e293b);
  }

  focusDesk({ instant = false } = {}) {
    const destPos = { x: -0.35, y: 1.46, z: -0.25 };
    const destTarget = { x: -0.35, y: 1.39, z: -2.06 };
    if (instant) {
      this.camera.position.set(destPos.x, destPos.y, destPos.z);
      this.cameraTarget.set(destTarget.x, destTarget.y, destTarget.z);
      this.camera.lookAt(this.cameraTarget);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const tl = gsap.timeline({ onComplete: resolve });
      tl.to(this.camera.position, { ...destPos, duration: 2.1, ease: 'power3.inOut' }, 0);
      tl.to(
        this.cameraTarget,
        {
          ...destTarget,
          duration: 2.1,
          ease: 'power3.inOut',
          onUpdate: () => this.camera.lookAt(this.cameraTarget)
        },
        0
      );
    });
  }

  triggerInitGlow() {
    this.setMonitorMode('init');
    gsap.to(this.monitorLight, { intensity: 26, duration: 1.3, ease: 'power2.in' });
    gsap.to(this.purpleLight, { intensity: 14, duration: 1.3, ease: 'power2.in' });
    gsap.to(this.camera.position, {
      x: -0.35,
      y: 1.41,
      z: -1.32,
      duration: 1.45,
      ease: 'power2.in'
    });
  }

  handleResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const elapsed = this.clock.getElapsedTime();
    if (this.dust) {
      this.dust.rotation.y = elapsed * 0.025;
    }
    if (this.ambientGlowEnabled && this.lampLight) {
      this.lampLight.intensity = 8.4 + Math.sin(elapsed * 2.1) * 0.3;
    }

    this.camera.lookAt(this.cameraTarget);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.cameraTarget);
    gsap.killTweensOf(this.monitorLight);
    gsap.killTweensOf(this.purpleLight);
    this.monitorDisplay.texture.dispose();
    this.windowTexture.dispose();
    this.renderer.dispose();
  }
}
