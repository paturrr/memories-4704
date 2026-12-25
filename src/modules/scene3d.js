import * as THREE from "three";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const WARP_STATE_KEY = "si4704_v2_warp_state";

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RIBBON_COLORS = [
  0x8c74bc, // lavender
  0x1d697e, // ocean teal
  0x538ac2, // sky indigo
  0xc4365d, // rose berry
  0x3f8564, // sage green
  0xc8a94e  // warm gold
];

const LIGHT_PARTICLE_COLORS = [
  new THREE.Color("#181D59"),
  new THREE.Color("#1D697E"),
  new THREE.Color("#C4365D"),
  new THREE.Color("#3F8564"),
  new THREE.Color("#8C74BC"),
  new THREE.Color("#C8A94E")
];

const DARK_PARTICLE_COLORS = [
  new THREE.Color("#F2F4FA"),
  new THREE.Color("#7CD0E6"),
  new THREE.Color("#EB819E"),
  new THREE.Color("#A892E6"),
  new THREE.Color("#F5D68A"),
  new THREE.Color("#88D4B0")
];

function buildParametricLoop(index, layerOffset) {
  const pts = [];
  const segments = 128;
  const angleBase = (index / 6) * Math.PI * 2;
  const radX = 2.15 + (index % 3) * 0.42 + layerOffset * 0.14;
  const radY = 1.45 + ((index + 1) % 3) * 0.36 + layerOffset * 0.11;
  const waveFreq = 2 + (index % 3);
  const zAmp = 0.55 + (index % 2) * 0.35;

  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const lobe = 1 + 0.28 * Math.sin(waveFreq * t + angleBase);
    const x = Math.cos(t + angleBase * 0.5) * radX * lobe;
    const y = Math.sin(t + angleBase * 0.35) * radY * lobe;
    const z = Math.sin(waveFreq * t + index * 1.1) * zAmp + layerOffset * 0.12;
    pts.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.CatmullRomCurve3(pts, true);
}

export function createThreeBackdrop(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9.2);

  const isCompactViewport = () => window.innerWidth <= 680;
  const getTargetDpr = () => Math.min(window.devicePixelRatio || 1, isCompactViewport() ? 1.5 : 2);
  const initDpr = getTargetDpr();

  renderer.setPixelRatio(initDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  /* Soft lights for subtle 3D depth rings & crystal droplets */
  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0xfff4f8, 1.15);
  keyLight.position.set(6, 8, 10);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x47b0c8, 1.4, 30);
  fillLight.position.set(-7, -4, 6);
  scene.add(fillLight);

  /* 1. Sculpted 3D Multi-Band Organic Contour Ribbon (Hero & Closing centerpiece) */
  const ribbonGroup = new THREE.Group();
  const ribbonMaterials = [];
  const ribbonBands = [];

  RIBBON_COLORS.forEach((hex, idx) => {
    const bandGroup = new THREE.Group();
    const baseRot = new THREE.Euler(idx * 0.32, idx * 0.48, idx * 0.26);
    bandGroup.rotation.copy(baseRot);

    for (let layer = 0; layer < 5; layer++) {
      const curve = buildParametricLoop(idx, layer - 2);
      const points = curve.getPoints(160);
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const mat = new THREE.LineBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.42 - layer * 0.055
      });
      ribbonMaterials.push({ mat, baseOpacity: 0.42 - layer * 0.055 });
      const line = new THREE.Line(geo, mat);
      bandGroup.add(line);
    }

    ribbonGroup.add(bandGroup);
    ribbonBands.push({
      group: bandGroup,
      baseRot,
      speedX: 0.08 + (idx % 3) * 0.045,
      speedY: 0.11 + (idx % 2) * 0.05,
      phase: idx * 1.15
    });
  });
  scene.add(ribbonGroup);

  /* 2. Volumetric 3D Memory Particle Field (custom circular bokeh shader) */
  const PARTICLE_COUNT = 820;
  const posAttr = new Float32Array(PARTICLE_COUNT * 3);
  const colAttr = new Float32Array(PARTICLE_COUNT * 3);
  const sizeAttr = new Float32Array(PARTICLE_COUNT);
  const seedAttr = new Float32Array(PARTICLE_COUNT);

  const rand = mulberry32(4704);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    posAttr[i * 3] = (rand() - 0.5) * 30;
    posAttr[i * 3 + 1] = (rand() - 0.5) * 20;
    posAttr[i * 3 + 2] = (rand() - 0.5) * 28 - 4;
    sizeAttr[i] = 3.5 + rand() * 8.5;
    seedAttr[i] = rand() * Math.PI * 2;
    const c = LIGHT_PARTICLE_COLORS[i % LIGHT_PARTICLE_COLORS.length];
    colAttr[i * 3] = c.r;
    colAttr[i * 3 + 1] = c.g;
    colAttr[i * 3 + 2] = c.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(posAttr, 3));
  particleGeo.setAttribute("aColor", new THREE.BufferAttribute(colAttr, 3));
  particleGeo.setAttribute("aSize", new THREE.BufferAttribute(sizeAttr, 1));
  particleGeo.setAttribute("aSeed", new THREE.BufferAttribute(seedAttr, 1));
  let activeParticleCount = isCompactViewport() ? 320 : PARTICLE_COUNT;
  particleGeo.setDrawRange(0, activeParticleCount);

  const particleMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: initDpr },
      uWhiteMix: { value: 0 },
      uOpacity: { value: 0.72 },
      uWarpBoost: { value: 0 }
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uWarpBoost;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.35 + aSeed) * 0.28;
        p.y += cos(uTime * 0.3 + aSeed * 1.3) * 0.24;
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float dist = max(1.5, -mvPosition.z);
        gl_PointSize = aSize * uPixelRatio * (11.0 / dist) * (1.0 + uWarpBoost * 1.35);
        vColor = aColor;
        vAlpha = smoothstep(26.0, 4.0, dist);
      }
    `,
    fragmentShader: `
      uniform float uWhiteMix;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.08, d);
        vec3 col = mix(vColor, vec3(0.95, 0.98, 1.0), uWhiteMix);
        gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
      }
    `
  });

  const particlePoints = new THREE.Points(particleGeo, particleMat);
  scene.add(particlePoints);

  /* 3. Floating 3D Translucent Orbit Rings & Glass Droplets across middle scroll sections */
  const driftGroup = new THREE.Group();
  const driftItems = [];

  for (let i = 0; i < 6; i++) {
    const ringGeo = new THREE.TorusGeometry(1.1 + (i % 3) * 0.55, 0.012, 12, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: RIBBON_COLORS[i % RIBBON_COLORS.length],
      transparent: true,
      opacity: 0.26
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    const side = i % 2 === 0 ? -1 : 1;
    ring.position.set(side * (4.2 + (i % 3) * 1.4), (i - 2.5) * 2.1, -3.5 - i * 1.4);
    ring.rotation.set(i * 0.6, i * 0.9, 0.4);
    driftGroup.add(ring);
    driftItems.push({ mesh: ring, mat: ringMat, baseOpacity: 0.26, baseY: ring.position.y, speed: 0.16 + i * 0.03, side });
  }

  for (let i = 0; i < 5; i++) {
    const orbGeo = new THREE.IcosahedronGeometry(0.42 + (i % 3) * 0.16, 1);
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: RIBBON_COLORS[(i + 2) % RIBBON_COLORS.length],
      transparent: true,
      opacity: 0.16,
      roughness: 0.18,
      metalness: 0.05,
      wireframe: i % 2 === 0
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    const side = i % 2 === 0 ? 1 : -1;
    orb.position.set(side * (3.6 + (i % 2) * 2.1), (i - 2) * 2.3, -2.5 - i * 1.8);
    driftGroup.add(orb);
    driftItems.push({ mesh: orb, mat: orbMat, baseOpacity: 0.16, baseY: orb.position.y, speed: 0.24 + i * 0.04, side });
  }

  scene.add(driftGroup);

  /* Runtime state */
  let running = false;
  let rafId = null;
  let elapsed = 0;
  let lastTs = 0;
  let scrollProgress = 0;
  let targetScroll = 0;
  let scrollVel = 0;
  let kenanganMix = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let isDarkTheme = false;
  let warpOut = 0;
  let warpIn = 0;
  let warpOutStart = 0;
  let warpOutDuration = 360;
  let warpInStart = 0;
  let warpInDuration = 340;
  let warpResolve = null;
  let warpFallbackTimer = null;
  let lastFov = 48;

  const setTheme = (dark) => {
    isDarkTheme = Boolean(dark);
    const palette = isDarkTheme ? DARK_PARTICLE_COLORS : LIGHT_PARTICLE_COLORS;
    const attr = particleGeo.getAttribute("aColor");
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const c = palette[i % palette.length];
      attr.setXYZ(i, c.r, c.g, c.b);
    }
    attr.needsUpdate = true;
  };

  const setScrollState = (progress, velocity = 0, stageActiveRatio = 0) => {
    targetScroll = clamp01(progress);
    scrollVel = Math.max(-45, Math.min(45, velocity));
    kenanganMix = clamp01(stageActiveRatio);
  };

  const onPointerMove = (e) => {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  let lastWidth = window.innerWidth;
  let lastHeight = window.innerHeight;

  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (isCompactViewport() && Math.abs(w - lastWidth) <= 1 && Math.abs(h - lastHeight) < 160) {
      return;
    }
    lastWidth = w;
    lastHeight = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dpr = getTargetDpr();
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    particleMat.uniforms.uPixelRatio.value = dpr;
    activeParticleCount = isCompactViewport() ? 320 : PARTICLE_COUNT;
    particleGeo.setDrawRange(0, activeParticleCount);
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });

  const renderFrame = (dt) => {
    elapsed += dt;
    const now = performance.now();

    if (warpOutStart > 0) {
      const t = clamp01((now - warpOutStart) / warpOutDuration);
      warpOut = t;
      if (t >= 1) {
        warpOutStart = 0;
        if (warpFallbackTimer) {
          clearTimeout(warpFallbackTimer);
          warpFallbackTimer = null;
        }
        const done = warpResolve;
        warpResolve = null;
        done?.();
      }
    }

    if (warpInStart > 0) {
      const t = clamp01((now - warpInStart) / warpInDuration);
      warpIn = Math.pow(1 - t, 2.2);
      if (t >= 1) {
        warpInStart = 0;
        warpIn = 0;
      }
    }

    const warpEnergy = Math.max(warpOut, warpIn);
    scrollProgress = lerp(scrollProgress, targetScroll, Math.min(1, dt * 6.5));
    smoothPointerX = lerp(smoothPointerX, pointerX, Math.min(1, dt * 4.5));
    smoothPointerY = lerp(smoothPointerY, pointerY, Math.min(1, dt * 4.5));

    /* Subtle 3D camera sway + scroll dive + continuous warp-zoom transition */
    const baseZ = 9.2 - kenanganMix * 1.4 - Math.min(0.65, Math.abs(scrollVel) * 0.012);
    const warpOutEase = warpOut * warpOut;
    const warpZOffset =
      warpOut > 0 ? -(warpOutEase * 6.2) : warpIn > 0 ? -(warpIn * 1.8) : 0;
    const nextFov = 48 + warpOutEase * 28 + warpIn * 12;
    if (Math.abs(nextFov - lastFov) > 0.05) {
      lastFov = nextFov;
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }

    camera.position.x = smoothPointerX * 0.65 * (1 - warpOutEase * 0.65);
    camera.position.y = smoothPointerY * 0.45 * (1 - warpOutEase * 0.65);
    camera.position.z = baseZ + warpZOffset;
    camera.lookAt(0, 0, -2);

    /* Ribbon sculpture choreography: Hero portal -> dissolves -> reforms at Closing & warp */
    const heroOut = clamp01(scrollProgress / 0.16);
    const closingIn = clamp01((scrollProgress - 0.84) / 0.16);
    const baseRibbonVis = Math.max(1 - heroOut * 1.15, closingIn * 0.9);
    const ribbonVis = Math.max(baseRibbonVis, warpEnergy);
    const baseRibbonScale =
      closingIn > 0.05 ? lerp(1.65, 1.02, closingIn) : lerp(1.0, 2.85, heroOut);
    const ribbonScale =
      warpOut > 0
        ? lerp(baseRibbonScale, 3.8, warpOutEase)
        : warpIn > 0
          ? lerp(baseRibbonScale, 1.65, warpIn)
          : baseRibbonScale;
    const ribbonZ =
      warpOut > 0
        ? lerp(0, 2.4, warpOutEase)
        : closingIn > 0.05
          ? lerp(-4.5, -0.4, closingIn)
          : lerp(0, 6.2, heroOut);

    ribbonGroup.visible = ribbonVis > 0.02;
    ribbonGroup.scale.setScalar(ribbonScale);
    ribbonGroup.position.set(
      smoothPointerX * 0.25 * (1 - warpOutEase),
      smoothPointerY * 0.2 * (1 - warpOutEase),
      ribbonZ
    );
    ribbonGroup.rotation.y =
      elapsed * (0.12 + warpEnergy * 3.2) + scrollProgress * 2.8 + smoothPointerX * 0.28;
    ribbonGroup.rotation.x = Math.sin(elapsed * 0.25) * 0.14 - smoothPointerY * 0.22;

    ribbonBands.forEach((b) => {
      b.group.rotation.x = b.baseRot.x + Math.sin(elapsed * b.speedX + b.phase) * 0.16;
      b.group.rotation.y = b.baseRot.y + Math.cos(elapsed * b.speedY + b.phase) * 0.18;
      const breathe = 1 + Math.sin(elapsed * 0.9 + b.phase) * 0.04;
      b.group.scale.setScalar(breathe);
    });

    const themeBoost = isDarkTheme ? 1.25 : 1.0;
    ribbonMaterials.forEach(({ mat, baseOpacity }) => {
      mat.opacity = clamp01(baseOpacity * ribbonVis * themeBoost * (1 + warpEnergy * 0.45));
    });

    /* Particle galaxy drift + scroll kinetic warp + continuous transition coast */
    particleMat.uniforms.uTime.value = elapsed;
    particleMat.uniforms.uWhiteMix.value = lerp(
      particleMat.uniforms.uWhiteMix.value,
      kenanganMix,
      Math.min(1, dt * 5)
    );
    particleMat.uniforms.uWarpBoost.value = warpEnergy;
    particleMat.uniforms.uOpacity.value = clamp01(
      (isDarkTheme ? 0.85 : lerp(0.68, 0.9, kenanganMix)) + warpEnergy * 0.22
    );

    const pos = particleGeo.getAttribute("position");
    const warpSpeed = dt * (0.45 + kenanganMix * 1.15 + warpEnergy * 48) + scrollVel * 0.016;
    for (let i = 0; i < activeParticleCount; i++) {
      let z = pos.getZ(i) + warpSpeed;
      if (z > 10) z -= 28;
      if (z < -18) z += 28;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    scrollVel *= 0.9;

    /* Floating middle-section 3D rings & crystal droplets */
    const middlePresence = clamp01((scrollProgress - 0.1) * 4) * clamp01((0.95 - scrollProgress) * 4);
    driftGroup.visible = middlePresence > 0.02;
    driftItems.forEach((item, idx) => {
      item.mesh.rotation.x += dt * item.speed;
      item.mesh.rotation.y += dt * (item.speed * 0.8);
      item.mesh.position.y =
        item.baseY + Math.sin(elapsed * 0.55 + idx) * 0.45 + (scrollProgress - 0.5) * 4.2 * item.side;
      item.mat.opacity = item.baseOpacity * middlePresence * (isDarkTheme ? 1.3 : 1);
    });

    renderer.render(scene, camera);
  };

  const loop = (ts) => {
    if (!running) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    renderFrame(dt);
    rafId = requestAnimationFrame(loop);
  };

  const start = () => {
    if (running) return;
    running = true;
    lastTs = 0;
    canvas.hidden = false;
    rafId = requestAnimationFrame(loop);
  };

  const stop = () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    renderFrame(0.016);
  };

  const saveWarpSnapshot = () => {
    try {
      sessionStorage.setItem(WARP_STATE_KEY, JSON.stringify({ elapsed }));
    } catch {
      /* Ignore storage errors */
    }
  };

  const restoreWarpSnapshot = () => {
    try {
      const raw = sessionStorage.getItem(WARP_STATE_KEY);
      if (!raw) return;
      sessionStorage.removeItem(WARP_STATE_KEY);
      const snap = JSON.parse(raw);
      if (snap && Number.isFinite(snap.elapsed)) {
        elapsed = snap.elapsed;
      }
    } catch {
      /* Ignore storage errors */
    }
  };

  const playWarpOut = (durationMs = 360) => {
    start();
    warpInStart = 0;
    warpIn = 0;
    warpOut = 0;
    warpOutDuration = durationMs;
    warpOutStart = performance.now();
    if (warpFallbackTimer) clearTimeout(warpFallbackTimer);
    return new Promise((resolve) => {
      const finish = () => {
        saveWarpSnapshot();
        resolve();
      };
      warpResolve = finish;
      warpFallbackTimer = setTimeout(() => {
        if (warpResolve === finish) {
          warpResolve = null;
          warpOutStart = 0;
          finish();
        }
      }, durationMs + 80);
    });
  };

  const playWarpIn = (durationMs = 340) => {
    restoreWarpSnapshot();
    start();
    warpOutStart = 0;
    warpOut = 0;
    warpIn = 1;
    warpInDuration = durationMs;
    warpInStart = performance.now();
    renderFrame(0.008);
  };

  const resetWarp = () => {
    warpOutStart = 0;
    warpInStart = 0;
    warpOut = 0;
    warpIn = 0;
    if (warpFallbackTimer) {
      clearTimeout(warpFallbackTimer);
      warpFallbackTimer = null;
    }
    warpResolve = null;
    lastFov = 48;
    camera.fov = 48;
    camera.updateProjectionMatrix();
  };

  /* Initial static crisp frame */
  renderFrame(0.016);

  return {
    start,
    stop,
    setTheme,
    setScrollState,
    playWarpOut,
    playWarpIn,
    resetWarp
  };
}
