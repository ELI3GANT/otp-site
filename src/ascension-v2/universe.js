import * as THREE from 'three';
import { CHAPTERS, SHOWCASE_MEDIA } from './chapters.js';
import { STARFIELD_VERTEX, STARFIELD_FRAGMENT, NEBULA_VERTEX, NEBULA_FRAGMENT } from './shaders.js';

export function createCosmicUniverse(hostEl, { isMobile = false, reducedMotion = false } = {}) {
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch {
    return null;
  }

  let pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(hostEl.clientWidth || window.innerWidth, hostEl.clientHeight || window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.className = 'genesis-canvas';
  hostEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05040b');
  scene.fog = new THREE.FogExp2('#05040b', 0.014);

  const width = hostEl.clientWidth || window.innerWidth;
  const height = hostEl.clientHeight || window.innerHeight;
  const aspect = width / Math.max(1, height);
  const isPortrait = aspect < 1;

  const camera = new THREE.PerspectiveCamera(isPortrait ? 54 : 44, aspect, 0.1, 220);
  camera.position.set(0, 0, 26);

  // Intelligent theme & accent lighting
  const ambientLight = new THREE.AmbientLight('#c7d2fe', 0.65);
  const keyLight = new THREE.DirectionalLight('#fff7ed', 2.2);
  keyLight.position.set(8, 12, 18);
  const accentLight = new THREE.PointLight('#d4af66', 18, 60, 1.5);
  accentLight.position.set(0, 2, 10);
  const rimLight = new THREE.PointLight('#818cf8', 12, 70, 1.4);
  rimLight.position.set(-10, -4, -20);
  scene.add(ambientLight, keyLight, accentLight, rimLight);

  // 1. GPU-Accelerated Starfield
  const starCount = isMobile ? 1100 : 2400;
  const starGeo = track(new THREE.BufferGeometry());
  const starPos = new Float32Array(starCount * 3);
  const starSize = new Float32Array(starCount);
  const starSeed = new Float32Array(starCount);
  const starCol = new Float32Array(starCount * 3);
  const palette = [new THREE.Color('#ffffff'), new THREE.Color('#fde68a'), new THREE.Color('#c4b5fd'), new THREE.Color('#93c5fd')];

  for (let i = 0; i < starCount; i++) {
    const spread = isPortrait ? 34 : 52;
    starPos[i * 3] = (Math.random() - 0.5) * spread;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * spread;
    starPos[i * 3 + 2] = Math.random() * 120 - 90;
    starSize[i] = 0.6 + Math.random() * 1.9;
    starSeed[i] = Math.random();
    const c = palette[i % palette.length];
    starCol[i * 3] = c.r;
    starCol[i * 3 + 1] = c.g;
    starCol[i * 3 + 2] = c.b;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
  starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeed, 1));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(starCol, 3));

  const starMat = track(new THREE.ShaderMaterial({
    vertexShader: STARFIELD_VERTEX,
    fragmentShader: STARFIELD_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uWarp: { value: 0 },
      uPixelRatio: { value: pixelRatio }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  const starPoints = new THREE.Points(starGeo, starMat);
  scene.add(starPoints);

  // 2. Layered Nebula Clouds
  const nebulaMat = track(new THREE.ShaderMaterial({
    vertexShader: NEBULA_VERTEX,
    fragmentShader: NEBULA_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color('#6366f1') },
      uSecondary: { value: new THREE.Color('#ec4899') },
      uOpacity: { value: 0.42 }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  }));
  const nebulaPlaneGeo = track(new THREE.PlaneGeometry(58, 36));
  const nebula1 = new THREE.Mesh(nebulaPlaneGeo, nebulaMat);
  nebula1.position.set(-6, 4, -28);
  const nebula2 = new THREE.Mesh(nebulaPlaneGeo, nebulaMat);
  nebula2.position.set(8, -5, -62);
  nebula2.rotation.z = 0.4;
  scene.add(nebula1, nebula2);

  // 3. Instanced Black Titanium & Crystal Shards
  const shardCount = isMobile ? 48 : 96;
  const shardGeo = track(new THREE.OctahedronGeometry(0.42, 0));
  const shardMat = track(new THREE.MeshPhysicalMaterial({
    color: '#18181f',
    metalness: 0.88,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 0.95
  }));
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  const shardData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < shardCount; i++) {
    const angle = (i / shardCount) * Math.PI * 8;
    const radius = 3.2 + (i % 7) * (isPortrait ? 0.65 : 1.05);
    const z = 20 - (i / shardCount) * 76;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * (isPortrait ? 1.15 : 0.68);
    const scale = 0.35 + Math.random() * 0.85;
    shardData.push({
      baseX: x,
      baseY: y,
      baseZ: z,
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      speed: 0.25 + Math.random() * 0.55,
      scale
    });
    dummy.position.set(x, y, z);
    dummy.scale.set(scale * 0.65, scale * 1.45, scale * 0.65);
    dummy.updateMatrix();
    shards.setMatrixAt(i, dummy.matrix);
  }
  shards.instanceMatrix.needsUpdate = true;
  scene.add(shards);

  // 4. Chapter 01 — Planetary Horizon & Orbital Ring
  const planetGroup = new THREE.Group();
  planetGroup.position.set(isPortrait ? 0 : 4.2, isPortrait ? -5.8 : -4.2, 10);
  const planetGeo = track(new THREE.SphereGeometry(4.4, 48, 32));
  const planetMat = track(new THREE.MeshStandardMaterial({
    color: '#0e0c18',
    metalness: 0.65,
    roughness: 0.38
  }));
  const planet = new THREE.Mesh(planetGeo, planetMat);
  const ringGeo = track(new THREE.RingGeometry(5.6, 7.2, 72));
  const ringMat = track(new THREE.MeshBasicMaterial({
    color: '#d4af66',
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide
  }));
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI * 0.42;
  ring.rotation.y = 0.22;
  planetGroup.add(planet, ring);
  scene.add(planetGroup);

  // 5. Chapters 02, 03, 04 — Black Titanium Display Monoliths
  const texLoader = new THREE.TextureLoader();
  const titaniumFrameMat = track(new THREE.MeshPhysicalMaterial({
    color: '#111116',
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.8
  }));

  function createDisplayMonolith(item, x, y, z, w, h) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const frameGeo = track(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.14));
    const frame = new THREE.Mesh(frameGeo, titaniumFrameMat);

    const screenGeo = track(new THREE.PlaneGeometry(w, h));
    const screenMat = track(new THREE.MeshBasicMaterial({ color: '#1b1b26' }));
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.z = 0.08;

    texLoader.load(
      item.src,
      (tex) => {
        track(tex);
        tex.colorSpace = THREE.SRGBColorSpace;
        screenMat.map = tex;
        screenMat.color.set('#ffffff');
        screenMat.needsUpdate = true;
      },
      undefined,
      () => {}
    );

    group.add(frame, screen);
    scene.add(group);
    return group;
  }

  const monoliths = [];
  // Chapter 02: Create (Websites)
  SHOWCASE_MEDIA.create.forEach((item, idx) => {
    const x = isPortrait ? (idx - 1) * 1.35 : (idx - 1) * 3.6;
    const y = isPortrait ? (idx - 1) * 1.1 : (idx === 1 ? 0.55 : -0.35);
    const z = 1.5 - idx * 1.4;
    const m = createDisplayMonolith(item, x, y, z, isPortrait ? 2.1 : 2.9, isPortrait ? 1.3 : 1.8);
    m.rotation.y = (1 - idx) * (isPortrait ? 0.14 : 0.22);
    monoliths.push(m);
  });

  // Chapter 03: Build (Apps)
  SHOWCASE_MEDIA.build.forEach((item, idx) => {
    const x = isPortrait ? (idx - 1) * 1.25 : (idx - 1) * 3.2;
    const y = isPortrait ? (idx % 2 === 0 ? 0.8 : -0.8) : (idx === 1 ? -0.3 : 0.4);
    const z = -16.5 - idx * 1.2;
    const isPhone = item.src.includes('iphone');
    const m = createDisplayMonolith(item, x, y, z, isPhone ? 1.35 : 2.6, isPhone ? 2.4 : 1.65);
    m.rotation.y = (1 - idx) * 0.18;
    monoliths.push(m);
  });

  // Chapter 04: Grow (OTP OS & Command)
  SHOWCASE_MEDIA.grow.forEach((item, idx) => {
    const x = isPortrait ? (idx === 0 ? -0.55 : 0.55) : (idx === 0 ? -1.9 : 1.9);
    const y = isPortrait ? (idx === 0 ? 0.95 : -0.95) : 0.15;
    const z = -34.5 - idx * 1.5;
    const m = createDisplayMonolith(item, x, y, z, isPortrait ? 2.3 : 3.2, isPortrait ? 1.45 : 2.0);
    m.rotation.y = idx === 0 ? 0.18 : -0.18;
    monoliths.push(m);
  });

  // 6. Chapter 05 — Cosmic Convergence & Official OTP Emblem
  const emblemGroup = new THREE.Group();
  emblemGroup.position.set(0, isPortrait ? 1.35 : 0.25, -57.5);

  const haloGeo = track(new THREE.TorusGeometry(isPortrait ? 1.45 : 2.35, 0.035, 16, 80));
  const haloMat = track(new THREE.MeshBasicMaterial({ color: '#e5c158', transparent: true, opacity: 0.78 }));
  const halo = new THREE.Mesh(haloGeo, haloMat);

  const haloInnerGeo = track(new THREE.TorusGeometry(isPortrait ? 1.12 : 1.85, 0.02, 12, 64));
  const haloInnerMat = track(new THREE.MeshBasicMaterial({ color: '#f472b6', transparent: true, opacity: 0.45 }));
  const haloInner = new THREE.Mesh(haloInnerGeo, haloInnerMat);

  const logoGeo = track(new THREE.PlaneGeometry(isPortrait ? 1.55 : 2.6, isPortrait ? 1.55 : 2.6));
  const logoMat = track(new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.96
  }));
  const logoMesh = new THREE.Mesh(logoGeo, logoMat);
  texLoader.load(
    '/assets/otp-logo-transparent.png',
    (tex) => {
      track(tex);
      tex.colorSpace = THREE.SRGBColorSpace;
      logoMat.map = tex;
      logoMat.needsUpdate = true;
    },
    undefined,
    () => {}
  );

  emblemGroup.add(halo, haloInner, logoMesh);
  scene.add(emblemGroup);

  // State & Adaptive Loop
  let progress = 0;
  let targetProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let paused = Boolean(reducedMotion);
  let visible = true;
  let rafId = null;
  let lastTime = performance.now();
  let elapsed = 0;
  let lowFpsStreak = 0;
  const targetAccent = new THREE.Color('#d4af66');
  const currentAccent = new THREE.Color('#d4af66');
  let lastFps = 60;

  function applyTheme() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    scene.background.set(isLight ? '#0d0c14' : '#05040b');
    scene.fog.color.copy(scene.background);
  }
  applyTheme();

  function setProgress(p) {
    targetProgress = Math.max(0, Math.min(1, p));
    const idx = Math.min(CHAPTERS.length - 1, Math.floor(targetProgress * CHAPTERS.length));
    targetAccent.set(CHAPTERS[idx].accentHex);
  }

  function setPointer(nx, ny) {
    pointerX = Math.max(-1, Math.min(1, nx));
    pointerY = Math.max(-1, Math.min(1, ny));
  }

  function setPaused(next) {
    paused = Boolean(next);
    if (!paused && visible && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function setVisible(next) {
    visible = Boolean(next);
    if (visible && !paused && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function resize() {
    const w = hostEl.clientWidth || window.innerWidth;
    const h = hostEl.clientHeight || window.innerHeight;
    const nextAspect = w / Math.max(1, h);
    camera.fov = nextAspect < 1 ? 54 : 44;
    camera.aspect = nextAspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function tick(now) {
    rafId = null;
    if (paused || !visible) return;

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    if (dt > 0) {
      const fps = 1 / dt;
      lastFps = lastFps * 0.9 + fps * 0.1;
      if (lastFps < 26) {
        lowFpsStreak += 1;
        if (lowFpsStreak > 20 && pixelRatio > 1) {
          pixelRatio = 1;
          renderer.setPixelRatio(1);
          starMat.uniforms.uPixelRatio.value = 1;
        }
      } else {
        lowFpsStreak = 0;
      }
    }

    const prevP = progress;
    progress += (targetProgress - progress) * Math.min(1, dt * 6.5);
    const warpSpeed = Math.min(1, Math.abs(targetProgress - prevP) * 14);

    // Smooth camera travel along Z-corridor
    const zPos = 24 - progress * 76;
    const swayX = Math.sin(progress * Math.PI * 2) * (isPortrait ? 0.45 : 1.15) + pointerX * 0.75;
    const swayY = Math.cos(progress * Math.PI * 2) * 0.35 - pointerY * 0.45;
    camera.position.set(swayX, swayY, zPos);
    camera.lookAt(swayX * 0.35, swayY * 0.35, zPos - 14);

    // Theme accent interpolation
    currentAccent.lerp(targetAccent, Math.min(1, dt * 3));
    accentLight.color.copy(currentAccent);
    accentLight.position.set(swayX, swayY + 1, zPos - 4);
    ringMat.color.copy(currentAccent);
    haloMat.color.copy(currentAccent);

    starMat.uniforms.uTime.value = elapsed;
    starMat.uniforms.uWarp.value = warpSpeed;
    nebulaMat.uniforms.uTime.value = elapsed;
    nebulaMat.uniforms.uPrimary.value.copy(currentAccent);

    // Animate crystal shards
    for (let i = 0; i < shardCount; i++) {
      const s = shardData[i];
      dummy.position.set(
        s.baseX + Math.sin(elapsed * 0.4 * s.speed + i) * 0.18,
        s.baseY + Math.cos(elapsed * 0.35 * s.speed + i) * 0.18,
        s.baseZ
      );
      dummy.rotation.set(s.rx + elapsed * 0.25 * s.speed, s.ry + elapsed * 0.35 * s.speed, 0);
      dummy.scale.set(s.scale * 0.65, s.scale * 1.45, s.scale * 0.65);
      dummy.updateMatrix();
      shards.setMatrixAt(i, dummy.matrix);
    }
    shards.instanceMatrix.needsUpdate = true;

    planet.rotation.y = elapsed * 0.04;
    ring.rotation.z = elapsed * 0.06;

    monoliths.forEach((m, idx) => {
      m.position.y += Math.sin(elapsed * 0.9 + idx) * 0.0012;
    });

    halo.rotation.z = elapsed * 0.35;
    halo.rotation.x = Math.sin(elapsed * 0.5) * 0.18;
    haloInner.rotation.z = -elapsed * 0.45;
    haloInner.rotation.y = Math.cos(elapsed * 0.4) * 0.22;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  // Initial render
  renderer.render(scene, camera);
  if (!paused && visible) {
    rafId = requestAnimationFrame(tick);
  }

  function dispose() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    for (const item of disposables) {
      try { item.dispose?.(); } catch {}
    }
    renderer.dispose();
    renderer.domElement?.remove();
  }

  return {
    setProgress,
    setPointer,
    setPaused,
    setVisible,
    applyTheme,
    resize,
    getFps: () => Math.round(lastFps),
    dispose
  };
}
