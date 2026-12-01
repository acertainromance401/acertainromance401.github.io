// Three.js r180 Chiaroscuro Sculptural Monolith — 3-Act Visual Transformation (Proposal 1)
//   Mode 0 · (01) Subjective Experience : Ring-free organic liquid-silk breathing emerging only where the pointer light falls
//   Mode 1 · (02) Objective Analysis    : Frozen precision geometry with crisp architectural wireframe & dual calibration rings
//   Mode 2 · (03) Self-Understanding    : Translucent Fresnel crystal shell revealing the luminous inner core spine within

import * as THREE from "../vendor/three.module.min.js";

export function mountHeroField(container) {
  if (!container) return null;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.AgXToneMapping || THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.08, 6.75);
  camera.lookAt(0, 0.08, 0);

  // Outer sculptural shell: Full intact silhouette generously filling the hero frame
  const baseGeo = new THREE.TorusKnotGeometry(0.98, 0.29, 260, 48, 2, 3);
  const origPos = baseGeo.attributes.position.array.slice();
  const origNorm = baseGeo.attributes.normal.array.slice();

  const alabasterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xdcdddf),
    roughness: 0.34,
    metalness: 0.1,
    clearcoat: 0.26,
    clearcoatRoughness: 0.3,
    transparent: true,
    opacity: 1.0
  });

  // Crisp analytical wireframe overlay (Mode 1) — depthWrite: false prevents invisible depth-buffer punching in Mode 0
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xf2f2f4,
    wireframe: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });

  // Custom Fresnel optical crystal shell shader (Mode 2 — luminous platinum rim + ruby-burgundy refraction)
  const fresnelMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uOpacity: { value: 0.0 },
      uRimColor: { value: new THREE.Color(0xf2f2f6) },
      uAccentColor: { value: new THREE.Color(0xc82342) }
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewPos = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uRimColor;
      uniform vec3 uAccentColor;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewPos);
        float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 2.35);
        float glassBody = 0.06;
        vec3 col = mix(uAccentColor, uRimColor, smoothstep(0.25, 0.85, fresnel));
        float alpha = (glassBody + fresnel * 0.92) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  // Luminous inner core spine running down the exact centerline of the sculpture (revealed in Mode 2)
  const coreGeo = new THREE.TorusKnotGeometry(0.98, 0.046, 260, 18, 2, 3);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfdf5f7,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });

  const coreHaloGeo = new THREE.TorusKnotGeometry(0.98, 0.105, 220, 18, 2, 3);
  const coreHaloMat = new THREE.MeshBasicMaterial({
    color: 0xc82342,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const sculptureGroup = new THREE.Group();
  const solidMesh = new THREE.Mesh(baseGeo, alabasterMat);
  const wireMesh = new THREE.Mesh(baseGeo, wireMat);
  wireMesh.scale.setScalar(1.004);
  const glassRimMesh = new THREE.Mesh(baseGeo, fresnelMat);
  glassRimMesh.scale.setScalar(1.006);
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  const coreHaloMesh = new THREE.Mesh(coreHaloGeo, coreHaloMat);

  sculptureGroup.add(solidMesh, wireMesh, glassRimMesh, coreHaloMesh, coreMesh);

  // Architectural orbital calibration rings (hidden in Mode 0, crisp in Mode 1, whisper-quiet in Mode 2)
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0xf2f2f4,
    transparent: true,
    opacity: 0.0
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.005, 8, 128), outerRingMat);
  outerRing.rotation.x = Math.PI * 0.42;

  const innerRingMat = new THREE.MeshBasicMaterial({
    color: 0xc82342,
    transparent: true,
    opacity: 0.0
  });
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.006, 8, 96), innerRingMat);
  innerRing.rotation.y = Math.PI * 0.26;
  innerRing.rotation.x = Math.PI * 0.58;

  // Sparse low-opacity ambient dust motes
  const moteCount = 84;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const theta = (i / moteCount) * Math.PI * 2 * 3.7;
    const rad = 1.9 + ((i * 37) % 100) * 0.028;
    const y = (((i * 53) % 100) / 100 - 0.5) * 3.4;
    motePositions[i * 3] = Math.cos(theta) * rad;
    motePositions[i * 3 + 1] = y;
    motePositions[i * 3 + 2] = Math.sin(theta) * rad - 0.5;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xf2f2f5,
    size: 0.026,
    transparent: true,
    opacity: 0.3,
    depthWrite: false
  });
  const motes = new THREE.Points(moteGeo, moteMat);

  sculptureGroup.add(outerRing, innerRing, motes);
  sculptureGroup.position.set(0, 0.24, 0);
  scene.add(sculptureGroup);

  // Dynamic Chiaroscuro Museum Lighting
  const ambient = new THREE.AmbientLight(0x181920, 0.16);
  scene.add(ambient);

  const cursorKey = new THREE.PointLight(0xf6f6fa, 28, 12.5, 1.75);
  cursorKey.position.set(1.6, 1.1, 2.8);
  scene.add(cursorKey);

  const orbMat = new THREE.MeshBasicMaterial({ color: 0xf6f6fa, transparent: true, opacity: 0.92 });
  const orbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 16), orbMat);
  orbMesh.position.set(1.65, 0.8, 1.2);
  scene.add(orbMesh);

  const rimLight = new THREE.DirectionalLight(0xc82342, 2.05);
  rimLight.position.set(-3.5, -1.6, -1.4);
  scene.add(rimLight);

  const topGrazing = new THREE.DirectionalLight(0xdce3ec, 0.24);
  topGrazing.position.set(0.4, 4.5, 1.2);
  scene.add(topGrazing);

  // Target visual state per mode
  const PRESETS = [
    // Mode 0: (01) Subjective Experience — deep shadow, pointer flashlight, lush organic breathing, NO rings/grid
    {
      solidOpacity: 1.0,
      wireOpacity: 0.0,
      fresnelOpacity: 0.0,
      coreOpacity: 0.0,
      haloOpacity: 0.0,
      outerRing: 0.0,
      innerRing: 0.0,
      ringScale: 0.92,
      metal: 0.05,
      rough: 0.42,
      ambient: 0.15,
      topLight: 0.22,
      keyLight: 29.0,
      rimLight: 1.85,
      breathAmp: 0.088,
      orbOpacity: 0.95
    },
    // Mode 1: (02) Objective Analysis — frozen rigid geometry, crisp wireframe + dual calibration rings, even study light
    {
      solidOpacity: 0.88,
      wireOpacity: 0.34,
      fresnelOpacity: 0.0,
      coreOpacity: 0.0,
      haloOpacity: 0.0,
      outerRing: 0.42,
      innerRing: 0.78,
      ringScale: 1.05,
      metal: 0.24,
      rough: 0.48,
      ambient: 0.62,
      topLight: 1.38,
      keyLight: 13.5,
      rimLight: 0.95,
      breathAmp: 0.0,
      orbOpacity: 0.45
    },
    // Mode 2: (03) Self-Understanding — translucent crystal Fresnel shell revealing luminous inner core spine
    {
      solidOpacity: 0.12,
      wireOpacity: 0.0,
      fresnelOpacity: 0.86,
      coreOpacity: 0.98,
      haloOpacity: 0.4,
      outerRing: 0.14,
      innerRing: 0.24,
      ringScale: 0.98,
      metal: 0.12,
      rough: 0.08,
      ambient: 0.36,
      topLight: 0.9,
      keyLight: 18.0,
      rimLight: 2.2,
      breathAmp: 0.014,
      orbOpacity: 0.75
    }
  ];

  let mode = 0;
  let currentBreath = PRESETS[0].breathAmp;

  let pointerX = 1.65;
  let pointerY = 0.75;
  let smoothX = 1.65;
  let smoothY = 0.75;

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 720;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 0.85 ? 8.2 : 6.75;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const stageEl = container.closest(".hero-chiaroscuro") || window;
  stageEl.addEventListener("pointermove", (e) => {
    const rect = container.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
    pointerX = nx * 2.6;
    pointerY = ny * 1.8 + 0.3;
  }, { passive: true });

  function lerp(cur, tgt, rate = 0.085) {
    return cur + (tgt - cur) * rate;
  }

  function applyInstantPreset(p) {
    alabasterMat.opacity = p.solidOpacity;
    alabasterMat.depthWrite = p.solidOpacity > 0.5;
    alabasterMat.metalness = p.metal;
    alabasterMat.roughness = p.rough;
    wireMat.opacity = p.wireOpacity;
    wireMesh.visible = p.wireOpacity > 0.005;
    fresnelMat.uniforms.uOpacity.value = p.fresnelOpacity;
    glassRimMesh.visible = p.fresnelOpacity > 0.005;
    coreMat.opacity = p.coreOpacity;
    coreMesh.visible = p.coreOpacity > 0.005;
    coreHaloMat.opacity = p.haloOpacity;
    coreHaloMesh.visible = p.haloOpacity > 0.005;
    outerRingMat.opacity = p.outerRing;
    outerRing.visible = p.outerRing > 0.005;
    innerRingMat.opacity = p.innerRing;
    innerRing.visible = p.innerRing > 0.005;
    outerRing.scale.setScalar(p.ringScale);
    innerRing.scale.setScalar(0.96 + (p.ringScale - 1.0) * 0.6);
    ambient.intensity = p.ambient;
    topGrazing.intensity = p.topLight;
    cursorKey.intensity = p.keyLight;
    rimLight.intensity = p.rimLight;
    orbMat.opacity = p.orbOpacity;
    currentBreath = p.breathAmp;
  }

  function updateFrame(t) {
    const p = PRESETS[mode] || PRESETS[0];

    smoothX = lerp(smoothX, pointerX, 0.07);
    smoothY = lerp(smoothY, pointerY, 0.07);

    cursorKey.position.set(smoothX * 1.25, smoothY * 1.2 + 0.45, 2.85);
    orbMesh.position.set(smoothX * 0.88, smoothY * 0.82 + 0.28, 0.95);

    alabasterMat.opacity = lerp(alabasterMat.opacity, p.solidOpacity);
    alabasterMat.depthWrite = alabasterMat.opacity > 0.55;
    alabasterMat.metalness = lerp(alabasterMat.metalness, p.metal);
    alabasterMat.roughness = lerp(alabasterMat.roughness, p.rough);

    wireMat.opacity = lerp(wireMat.opacity, p.wireOpacity);
    wireMesh.visible = wireMat.opacity > 0.005;
    fresnelMat.uniforms.uOpacity.value = lerp(fresnelMat.uniforms.uOpacity.value, p.fresnelOpacity);
    glassRimMesh.visible = fresnelMat.uniforms.uOpacity.value > 0.005;
    coreMat.opacity = lerp(coreMat.opacity, p.coreOpacity);
    coreMesh.visible = coreMat.opacity > 0.005;
    coreHaloMat.opacity = lerp(coreHaloMat.opacity, p.haloOpacity);
    coreHaloMesh.visible = coreHaloMat.opacity > 0.005;

    outerRingMat.opacity = lerp(outerRingMat.opacity, p.outerRing);
    outerRing.visible = outerRingMat.opacity > 0.005;
    innerRingMat.opacity = lerp(innerRingMat.opacity, p.innerRing);
    innerRing.visible = innerRingMat.opacity > 0.005;
    const nextScale = lerp(outerRing.scale.x, p.ringScale);
    outerRing.scale.setScalar(nextScale);
    innerRing.scale.setScalar(0.96 + (nextScale - 1.0) * 0.6);

    ambient.intensity = lerp(ambient.intensity, p.ambient);
    topGrazing.intensity = lerp(topGrazing.intensity, p.topLight);
    cursorKey.intensity = lerp(cursorKey.intensity, p.keyLight);
    rimLight.intensity = lerp(rimLight.intensity, p.rimLight);
    orbMat.opacity = lerp(orbMat.opacity, p.orbOpacity);
    currentBreath = lerp(currentBreath, p.breathAmp, 0.07);

    // Multi-harmonic organic wave breathing (strongest in Mode 0, frozen in Mode 1, serene in Mode 2)
    const pos = baseGeo.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      const ox = origPos[i], oy = origPos[i + 1], oz = origPos[i + 2];
      const wave =
        (Math.sin(ox * 2.5 + t * 1.35) * Math.cos(oy * 2.2 - t * 0.95) +
          0.42 * Math.sin(oz * 3.1 + t * 0.85)) *
        currentBreath;
      pos[i] = ox + origNorm[i] * wave;
      pos[i + 1] = oy + origNorm[i + 1] * wave;
      pos[i + 2] = oz + origNorm[i + 2] * wave;
    }
    baseGeo.attributes.position.needsUpdate = true;

    const rotY = t * 0.14 + smoothX * 0.12;
    const rotX = 0.28 + smoothY * 0.08;
    solidMesh.rotation.set(rotX, rotY, 0);
    wireMesh.rotation.copy(solidMesh.rotation);
    glassRimMesh.rotation.copy(solidMesh.rotation);
    coreMesh.rotation.copy(solidMesh.rotation);
    coreHaloMesh.rotation.copy(solidMesh.rotation);

    outerRing.rotation.z = t * 0.08;
    outerRing.rotation.y = smoothX * 0.14;
    innerRing.rotation.z = -t * 0.11;
    innerRing.rotation.x = Math.PI * 0.58 + smoothY * 0.12;
    motes.rotation.y = t * 0.03;

    renderer.render(scene, camera);
  }

  let raf = 0;
  const t0 = performance.now();
  applyInstantPreset(PRESETS[0]);
  if (reducedMotion) {
    updateFrame(1.8);
  } else {
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      updateFrame((now - t0) * 0.001);
    };
    raf = requestAnimationFrame(loop);
  }

  return {
    setMode(nextMode) {
      mode = nextMode;
      if (reducedMotion) {
        applyInstantPreset(PRESETS[mode] || PRESETS[0]);
        updateFrame(1.8);
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      renderer.dispose();
    }
  };
}
