// Instrument 06 · YUGEN (SentiVision) — Real 249-Sample Three.js 3D RGB Emotion Cube & Live 3-NN Explorer
import * as THREE from "../vendor/three.module.min.js";
import { YUGEN_SAMPLES } from "../data/yugen-samples.js";

export function mountYugenInstrument(mountEl, lang) {
  let showAugmented = true;
  let queryHex = "#3b6e8c";

  mountEl.innerHTML = `
    <div class="instrument__bar">
      <span class="instrument__id">YUGEN · 3D Color-Emotion Space</span>
      <span class="instrument__status">${lang === "ko" ? "실제 249개 표본 · 색상을 골라 전시 해설을 확인하세요" : "All 249 real samples · Pick any hue for live 3-NN reading"}</span>
    </div>
    <h2 class="instrument__title">${lang === "ko" ? "3D 색채-감정 분포 탐색기 & 데이터 누수 방어 검증" : "Interactive 3D RGB Emotion Cube & Statistical Integrity Explorer"}</h2>
    <p class="instrument__desc">${lang === "ko"
      ? "실제 YUGEN 연구 데이터(83개 감정, 249표본)를 3차원 RGB 공간에 그대로 띄웠습니다. 원하는 색을 고르면 진단이나 점수가 아닌 ‘가까운 감정의 결 3가지(3-NN)’를 연결선으로 비춰줍니다."
      : "Every point below is a real row from YUGEN's curated 249-sample dataset across 83 emotions. Pick a color to trace its 3 nearest emotional neighbors in 3D space — framed as gallery resonance, never clinical judgment."}</p>

    <div class="instrument__controls">
      <button type="button" class="inst-btn is-active" id="y-btn-249" aria-pressed="true">
        ${lang === "ko" ? "HSV Hybrid-C 보강 전체 (249표본 · 단일표본 0)" : "Full HSV Hybrid-C Dataset (249 Samples)"}
      </button>
      <button type="button" class="inst-btn" id="y-btn-base" aria-pressed="false">
        ${lang === "ko" ? "보강 전 원본 유지 표본만 (78표본)" : "Unaugmented Base Subset Only (78)"}
      </button>
      <label style="display:inline-flex; align-items:center; gap:0.5rem; font-family:var(--font-mono); font-size:0.78rem; margin-left:0.4rem;">
        <span>${lang === "ko" ? "감상 색상 선택:" : "Pick Brush Color:"}</span>
        <input type="color" id="y-color-input" value="${queryHex}" style="width:2.4rem; height:2.2rem; border:1px solid #44505c; background:none; cursor:pointer;">
      </label>
    </div>

    <div class="instrument__grid">
      <div class="inst-canvas-stage" id="y-three-stage"></div>
      <div>
        <div class="inst-readouts" id="y-nearest-readout"></div>
        <div class="inst-diff" style="grid-template-columns:1fr; margin-top:1rem;">
          <div class="inst-diff__pane">
            <div class="inst-diff__head">${lang === "ko" ? "왜 정확도가 +4.42%p 높은 RandomForest로 바꾸지 않았는가?" : "Why We Withheld RandomForest Despite +4.42%p Higher Accuracy"}</div>
            <p style="color:#cfd7df; line-height:1.6;">
              ${lang === "ko"
                ? "30회 반복 홀드아웃에서 RF(43.19%)가 KNN(38.77%)을 앞섰지만, 같은 원본 색에서 HSV로 미세 변주한 ‘형제 표본’들이 학습셋과 평가셋에 나뉘어 들어가 결정 트리가 힌트를 얻는 비독립성(누수 위험)을 확인했습니다. 숫자를 부풀리는 대신 투명한 3-NN과 전시 해설 방식을 지켰습니다."
                : "Across 30 holdout runs, RF (43.19% ± 6.32%) beat KNN (38.77%). However, sibling HSV variants split across train/test gave tree splits non-independent hints. MardyBum held back the model swap rather than shipping an inflated metric."}
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  function hexToRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function computeNearest(rgb) {
    const pool = showAugmented ? YUGEN_SAMPLES : YUGEN_SAMPLES.filter((s) => s.s === 0);
    const ranked = pool.map((s) => {
      const dr = s.r - rgb[0];
      const dg = s.g - rgb[1];
      const db = s.b - rgb[2];
      return { ...s, dist: Math.sqrt(dr * dr + dg * dg + db * db) };
    }).sort((a, b) => a.dist - b.dist);

    const top3 = [];
    const seen = new Set();
    for (const item of ranked) {
      if (!seen.has(item.e)) {
        seen.add(item.e);
        top3.push(item);
        if (top3.length === 3) break;
      }
    }
    const primaryFamily = top3[0]?.f;
    return top3.map((item) => ({
      ...item,
      weight: item.f === primaryFamily ? "1.00 (동일 감정군)" : "0.65 (인접 감정군)",
      weightEn: item.f === primaryFamily ? "1.00 (Same Family)" : "0.65 (Cross Family)"
    }));
  }

  const stage = mountEl.querySelector("#y-three-stage");
  let renderer, scene, camera, cubeGroup, sampleMeshes = [], rayGroup, querySphere;

  function refreshNearestUI() {
    const rgb = hexToRgb(queryHex);
    const top3 = computeNearest(rgb);

    mountEl.querySelector("#y-nearest-readout").innerHTML = top3.map((item, idx) => `
      <div>
        <div class="inst-readout__label">${lang === "ko" ? `가까운 결 0${idx + 1} · ${item.f}` : `Resonance 0${idx + 1} · ${item.f}`}</div>
        <div class="inst-readout__val" style="display:flex; align-items:center; gap:0.45rem;">
          <span style="display:inline-block; width:0.75rem; height:0.75rem; background:rgb(${item.r},${item.g},${item.b}); border:1px solid #fff5;"></span>
          <span>${item.e}</span>
        </div>
        <div class="inst-readout__sub">ΔRGB ${item.dist.toFixed(1)} · ${lang === "ko" ? item.weight : item.weightEn}</div>
      </div>
    `).join("");

    if (cubeGroup && rayGroup && querySphere) {
      sampleMeshes.forEach(({ mesh, data }) => {
        mesh.visible = showAugmented || data.s === 0;
      });

      const qPos = new THREE.Vector3(rgb[0] / 127.5 - 1, rgb[1] / 127.5 - 1, rgb[2] / 127.5 - 1);
      querySphere.position.copy(qPos);
      querySphere.material.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);

      while (rayGroup.children.length) rayGroup.remove(rayGroup.children[0]);
      top3.forEach((item) => {
        const tPos = new THREE.Vector3(item.r / 127.5 - 1, item.g / 127.5 - 1, item.b / 127.5 - 1);
        const lineGeo = new THREE.BufferGeometry().setFromPoints([qPos, tPos]);
        const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xf2b84b }));
        rayGroup.add(line);
      });
    }
  }

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const w = stage.clientWidth || 520;
    const h = Math.round(w * 0.68);
    renderer.setSize(w, h, false);
    stage.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 50);
    camera.position.set(0, 0.25, 4.35);

    cubeGroup = new THREE.Group();
    scene.add(cubeGroup);

    // RGB bounding cube wireframe
    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(2, 2, 2));
    cubeGroup.add(new THREE.LineSegments(boxEdges, new THREE.LineBasicMaterial({ color: 0x2c3844 })));

    const dotGeo = new THREE.SphereGeometry(0.036, 10, 10);
    YUGEN_SAMPLES.forEach((s) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(s.r / 255, s.g / 255, s.b / 255) });
      const mesh = new THREE.Mesh(dotGeo, mat);
      mesh.position.set(s.r / 127.5 - 1, s.g / 127.5 - 1, s.b / 127.5 - 1);
      cubeGroup.add(mesh);
      sampleMeshes.push({ mesh, data: s });
    });

    querySphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    cubeGroup.add(querySphere);

    rayGroup = new THREE.Group();
    cubeGroup.add(rayGroup);

    cubeGroup.rotation.x = 0.38;
    cubeGroup.rotation.y = -0.62;

    let dragging = false;
    let lx = 0, ly = 0;
    stage.addEventListener("pointerdown", (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      cubeGroup.rotation.y += (e.clientX - lx) * 0.009;
      cubeGroup.rotation.x = Math.max(-1.1, Math.min(1.1, cubeGroup.rotation.x + (e.clientY - ly) * 0.009));
      lx = e.clientX; ly = e.clientY;
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = () => {
      if (!reduced && !dragging) cubeGroup.rotation.y += 0.0032;
      renderer.render(scene, camera);
      if (!reduced) requestAnimationFrame(loop);
    };
    refreshNearestUI();
    loop();
  } catch {
    refreshNearestUI();
  }

  const btn249 = mountEl.querySelector("#y-btn-249");
  const btnBase = mountEl.querySelector("#y-btn-base");
  btn249.addEventListener("click", () => {
    showAugmented = true;
    btn249.classList.add("is-active"); btn249.setAttribute("aria-pressed", "true");
    btnBase.classList.remove("is-active"); btnBase.setAttribute("aria-pressed", "false");
    refreshNearestUI();
    if (renderer) renderer.render(scene, camera);
  });
  btnBase.addEventListener("click", () => {
    showAugmented = false;
    btnBase.classList.add("is-active"); btnBase.setAttribute("aria-pressed", "true");
    btn249.classList.remove("is-active"); btn249.setAttribute("aria-pressed", "false");
    refreshNearestUI();
    if (renderer) renderer.render(scene, camera);
  });
  mountEl.querySelector("#y-color-input").addEventListener("input", (e) => {
    queryHex = e.target.value;
    refreshNearestUI();
    if (renderer) renderer.render(scene, camera);
  });
}
