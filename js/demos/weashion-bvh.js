// WEASHION — Sculpted 3D Parametric Woven Garment Drape & Independent BVH Spatial Stage
import * as THREE from "../vendor/three.module.min.js";

export function mountWeashionInstrument(mountEl, lang) {
  let solved = true;
  let showBVH = true;
  let cacheWarm = false;

  mountEl.innerHTML = `
    <div class="instrument__bar">
      <span class="instrument__id">WEASHION · Surface Projection Stage</span>
      <span class="instrument__status">${lang === "ko" ? "3D 직조 표면을 드래그해 회전해 보세요" : "Drag 3D drape mesh to inspect"}</span>
    </div>
    <h2 class="instrument__title">${lang === "ko" ? "다중 레이어 의류 표면 보정 & 독립 공간 상자(BVH)" : "Multi-Layer Garment Surface Projection & Independent BVH"}</h2>
    <p class="instrument__desc">${lang === "ko"
      ? "안쪽 신체 표면(백색 조형) 위로 겉옷 직조 메쉬가 겹쳐질 때, 보정 전에는 어깨·가슴 능선에서 17.85mm의 침투(붉은 간섭 구역)가 발생합니다. 독립 BVH와 24-스윕 백트래킹을 켜면 삼각형 파손 없이 표면 위로 1.04mm까지 정밀하게 안착합니다."
      : "When outer fabric drapes across contoured body geometry, raw placement penetrates 17.85 mm at shoulder/chest ridges (crimson zones). Independent BVHs and 24-sweep backtracking lift the weave cleanly to 1.04 mm."}</p>

    <div class="instrument__controls">
      <button type="button" class="inst-btn is-active" id="w-btn-solved" aria-pressed="true">
        ${lang === "ko" ? "24-스윕 백트래킹 적용 (1.04mm)" : "24-Sweep Projection ON (1.04mm)"}
      </button>
      <button type="button" class="inst-btn" id="w-btn-raw" aria-pressed="false">
        ${lang === "ko" ? "보정 전 원시 중첩 (17.85mm 침투)" : "Raw Unsolved Overlap (17.85mm)"}
      </button>
      <button type="button" class="inst-btn is-active" id="w-btn-bvh" aria-pressed="true">
        ${lang === "ko" ? "독립 BVH 경계 격자" : "Independent BVH Bounds"}
      </button>
      <button type="button" class="inst-btn inst-btn--action" id="w-btn-cache">
        ${lang === "ko" ? "동일 치수 재착용 (0.072ms 캐시)" : "Test Warm Fit Cache (0.072ms)"}
      </button>
    </div>

    <div class="instrument__grid">
      <div class="inst-canvas-stage" id="w-three-stage"></div>
      <div>
        <div class="inst-readouts" id="w-readouts"></div>
        <div class="inst-meter-list" id="w-meters"></div>
        <p class="inst-note">
          ${lang === "ko"
            ? "피부 침투는 1.04mm로 억제했으나, 정적 형상 보존 방식의 특성상 두꺼운 의류끼리의 최대 잔여 겹침(62.20mm)은 숨기지 않고 앱 안에서도 그대로 안내합니다."
            : "Skin poke-through resolves to 1.04 mm, while static garment-to-garment overlap limits (max 62.20 mm) remain transparently disclosed inside the app."}
        </p>
      </div>
    </div>
  `;

  const stage = mountEl.querySelector("#w-three-stage");
  let renderer, scene, camera, rootGroup, clothGeo, origClothZ, clothColors, bvhGroup;

  function buildBodyZ(u, v) {
    // Sculpted anatomical upper-torso + shoulder ridge topography (not a primitive capsule!)
    const shoulder = Math.exp(-((u - 0.52) ** 2) * 5.2 - ((v - 0.35) ** 2) * 3.8) * 0.42
                   + Math.exp(-((u + 0.52) ** 2) * 5.2 - ((v - 0.35) ** 2) * 3.8) * 0.42;
    const sternum = Math.exp(-(u ** 2) * 2.2 - ((v - 0.05) ** 2) * 1.8) * 0.52;
    const clav = -Math.exp(-(u ** 2) * 9.0 - ((v - 0.32) ** 2) * 14.0) * 0.14;
    return shoulder + sternum + clav - (u * u * 0.22 + v * v * 0.18);
  }

  function refreshMeshAndStats() {
    const solveTime = cacheWarm ? "0.072 ms" : (solved ? "51.90 s" : "80.89 s");
    const skinPen = solved ? "1.04 mm" : "17.85 mm";

    mountEl.querySelector("#w-readouts").innerHTML = `
      <div>
        <div class="inst-readout__label">${lang === "ko" ? "피부 관통 깊이" : "Skin Penetration"}</div>
        <div class="inst-readout__val ${solved ? "" : "inst-readout__val--amber"}">${skinPen}</div>
        <div class="inst-readout__sub">${lang === "ko" ? "시뮬레이터 실측" : "Simulator Measured"}</div>
      </div>
      <div>
        <div class="inst-readout__label">${cacheWarm ? (lang === "ko" ? "캐시 히트 복원" : "Warm Cache Hit") : (lang === "ko" ? "4슬롯 전체 계산" : "4-Slot Full Solve")}</div>
        <div class="inst-readout__val">${solveTime}</div>
        <div class="inst-readout__sub">${cacheWarm ? "9.43s → 0.072ms" : "-36% (C++17 -O2)"}</div>
      </div>
      <div>
        <div class="inst-readout__label">${lang === "ko" ? "면 보존 안전 기준" : "Mesh Safety Gate"}</div>
        <div class="inst-readout__val">≥10% · ≤60°</div>
        <div class="inst-readout__sub">${lang === "ko" ? "위험 시 변형 0 복귀" : "Safe zero fallback"}</div>
      </div>
    `;

    mountEl.querySelector("#w-meters").innerHTML = `
      <div>
        <div class="inst-meter__head"><span>${lang === "ko" ? "피부 침투 억제율" : "Skin Penetration Reduction"}</span><span>${skinPen}</span></div>
        <div class="inst-meter__track"><div class="inst-meter__fill ${solved ? "" : "inst-meter__fill--warn"}" style="width:${solved ? 94 : 18}%"></div></div>
      </div>
      <div>
        <div class="inst-meter__head"><span>${lang === "ko" ? "연산 비용 대비 효율" : "Compute Time"}</span><span>${solveTime}</span></div>
        <div class="inst-meter__track"><div class="inst-meter__fill" style="width:${cacheWarm ? 4 : (solved ? 64 : 100)}%"></div></div>
      </div>
      <div>
        <div class="inst-meter__head"><span>${lang === "ko" ? "의류 간 잔여 한계 (투명 공개)" : "Disclosed Garment-Garment Bound"}</span><span>62.20 mm</span></div>
        <div class="inst-meter__track"><div class="inst-meter__fill inst-meter__fill--amber" style="width:46%"></div></div>
      </div>
    `;

    if (clothGeo && bvhGroup) {
      bvhGroup.visible = showBVH;
      const pos = clothGeo.attributes.position.array;
      const col = clothGeo.attributes.color.array;
      for (let i = 0; i < origClothZ.length; i++) {
        const x = pos[i * 3];
        const y = pos[i * 3 + 1];
        const bodyZ = buildBodyZ(x / 1.35, y / 1.15);
        const rawClothZ = origClothZ[i];

        if (solved) {
          // 24-sweep tangent projection lifts fabric smoothly above skin surface + 0.055 clearance
          pos[i * 3 + 2] = Math.max(rawClothZ, bodyZ + 0.065);
          col[i * 3] = 0.86; col[i * 3 + 1] = 0.84; col[i * 3 + 2] = 0.79;
        } else {
          pos[i * 3 + 2] = rawClothZ;
          const penetrating = rawClothZ < bodyZ + 0.015;
          if (penetrating) {
            col[i * 3] = 0.86; col[i * 3 + 1] = 0.22; col[i * 3 + 2] = 0.14;
          } else {
            col[i * 3] = 0.58; col[i * 3 + 1] = 0.57; col[i * 3 + 2] = 0.54;
          }
        }
      }
      clothGeo.attributes.position.needsUpdate = true;
      clothGeo.attributes.color.needsUpdate = true;
      clothGeo.computeVertexNormals();
    }
  }

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const w = stage.clientWidth || 520;
    const h = Math.round(w * 0.66);
    renderer.setSize(w, h, false);
    stage.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 50);
    camera.position.set(0.3, -1.75, 3.35);
    camera.lookAt(0, 0.05, 0.15);

    const key = new THREE.DirectionalLight(0xfff7ec, 1.8);
    key.position.set(2.2, 2.5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc82342, 0.95);
    rim.position.set(-2.8, -1.5, 1.5);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0x3a3d42, 0.85));

    rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Group 0: Sculpted Alabaster Skin Surface
    const bodyGeo = new THREE.PlaneGeometry(2.6, 2.1, 64, 52);
    const bPos = bodyGeo.attributes.position.array;
    for (let i = 0; i < bPos.length; i += 3) {
      bPos[i + 2] = buildBodyZ(bPos[i] / 1.35, bPos[i + 1] / 1.15);
    }
    bodyGeo.computeVertexNormals();
    const bodyMesh = new THREE.Mesh(
      bodyGeo,
      new THREE.MeshPhysicalMaterial({ color: 0x2b2d31, roughness: 0.42, metalness: 0.12, side: THREE.DoubleSide })
    );
    rootGroup.add(bodyMesh);

    // Outer Garment Woven Structural Mesh
    clothGeo = new THREE.PlaneGeometry(2.62, 2.12, 44, 36);
    const cPos = clothGeo.attributes.position.array;
    const vCount = cPos.length / 3;
    origClothZ = new Float32Array(vCount);
    clothColors = new Float32Array(vCount * 3);
    for (let i = 0; i < vCount; i++) {
      const u = cPos[i * 3] / 1.35;
      const v = cPos[i * 3 + 1] / 1.15;
      // Flatter garment pattern before projection causes shoulder/chest intersection
      origClothZ[i] = 0.34 - (u * u * 0.28 + v * v * 0.20) + Math.sin(u * 9) * 0.015;
    }
    clothGeo.setAttribute("color", new THREE.BufferAttribute(clothColors, 3));

    const clothWire = new THREE.Mesh(
      clothGeo,
      new THREE.MeshBasicMaterial({ vertexColors: true, wireframe: true, transparent: true, opacity: 0.82 })
    );
    rootGroup.add(clothWire);

    // Independent BVH Spatial Hierarchy Planes
    bvhGroup = new THREE.Group();
    const addBvh = (wBox, hBox, dBox, ox, oy, oz, hex) => {
      const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(wBox, hBox, dBox));
      const seg = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.42 }));
      seg.position.set(ox, oy, oz);
      bvhGroup.add(seg);
    };
    addBvh(2.68, 2.18, 0.72, 0, 0, 0.16, 0xfaf8f4);
    addBvh(0.95, 0.85, 0.56, -0.68, 0.36, 0.24, 0xc82342);
    addBvh(0.95, 0.85, 0.56, 0.68, 0.36, 0.24, 0xc82342);
    rootGroup.add(bvhGroup);

    let dragging = false;
    let prevX = 0;
    stage.addEventListener("pointerdown", (e) => { dragging = true; prevX = e.clientX; });
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      rootGroup.rotation.z += (e.clientX - prevX) * 0.008;
      prevX = e.clientX;
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    refreshMeshAndStats();
    const loop = () => {
      if (!reduced && !dragging) rootGroup.rotation.z = Math.sin(performance.now() * 0.00045) * 0.22;
      renderer.render(scene, camera);
      if (!reduced) requestAnimationFrame(loop);
    };
    loop();
  } catch {
    refreshMeshAndStats();
  }

  const btnSolved = mountEl.querySelector("#w-btn-solved");
  const btnRaw = mountEl.querySelector("#w-btn-raw");
  const btnBvh = mountEl.querySelector("#w-btn-bvh");
  const btnCache = mountEl.querySelector("#w-btn-cache");

  btnSolved.addEventListener("click", () => {
    solved = true; cacheWarm = false;
    btnSolved.classList.add("is-active"); btnSolved.setAttribute("aria-pressed", "true");
    btnRaw.classList.remove("is-active"); btnRaw.setAttribute("aria-pressed", "false");
    refreshMeshAndStats();
    if (renderer) renderer.render(scene, camera);
  });
  btnRaw.addEventListener("click", () => {
    solved = false; cacheWarm = false;
    btnRaw.classList.add("is-active"); btnRaw.setAttribute("aria-pressed", "true");
    btnSolved.classList.remove("is-active"); btnSolved.setAttribute("aria-pressed", "false");
    refreshMeshAndStats();
    if (renderer) renderer.render(scene, camera);
  });
  btnBvh.addEventListener("click", () => {
    showBVH = !showBVH;
    btnBvh.classList.toggle("is-active", showBVH);
    btnBvh.setAttribute("aria-pressed", String(showBVH));
    refreshMeshAndStats();
    if (renderer) renderer.render(scene, camera);
  });
  btnCache.addEventListener("click", () => {
    solved = true; cacheWarm = true;
    btnSolved.classList.add("is-active"); btnRaw.classList.remove("is-active");
    refreshMeshAndStats();
    if (renderer) renderer.render(scene, camera);
  });
}
