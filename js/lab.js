import * as THREE from "./vendor/three.module.min.js";
import { renderShell, withStateHref } from "./site-shell.js";
import { LAB_LINEAGE } from "./data/projects-content.js";
import { observeReveals, bindMagnetic } from "./motion.js";

let activeNodeIdx = 0;
let globeController = null;

const TARGET_PRODUCTS = [
  { id: "DESIGN Agent", slug: "design-agent" },
  { id: "WEASHION", slug: "weashion" },
  { id: "YUGEN", slug: "yugen" },
  { id: "RIVAL", slug: "rival" },
  { id: "Project: NULL", slug: "project-null" },
  { id: "STACK112", slug: "stack112" }
];

const NODE_PRODUCT_LINKS = {
  "design-agent": ["DESIGN Agent", "WEASHION", "Project: NULL"],
  "wavy": ["WEASHION", "STACK112"],
  "minimal-transformer": ["STACK112"],
  "rl-prototypes": ["RIVAL"],
  "symbolic-llm-quantum": ["STACK112", "YUGEN"]
};

function mountMiniGlobe(canvasWrap) {
  if (!canvasWrap) return null;
  if (globeController) globeController.destroy();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  canvasWrap.innerHTML = "";
  canvasWrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 16 / 10, 0.1, 50);
  camera.position.set(0, 0.35, 4.1);

  const group = new THREE.Group();
  scene.add(group);

  // Unified Obsidian + Warm Ivory + Surgical Vermilion wire globe
  const sphereGeo = new THREE.SphereGeometry(1.28, 30, 18);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xb8b3a8,
    wireframe: true,
    transparent: true,
    opacity: 0.24
  });
  group.add(new THREE.Mesh(sphereGeo, wireMat));

  // City pulse beacons (Seoul, Tokyo, London, New York, Cairo, Sydney — 10-language RTL nod)
  const cities = [
    [37.56, 126.97, 0xc82342],
    [35.67, 139.65, 0xf2f2f4],
    [51.50, -0.12, 0xf2f2f4],
    [40.71, -74.00, 0xc82342],
    [30.04, 31.23, 0xf2f2f4],
    [-33.86, 151.20, 0xf2f2f4]
  ];

  cities.forEach(([lat, lon, hex]) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const r = 1.30;
    const x = -r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(hex === 0xc82342 ? 0.055 : 0.04, 14, 14),
      new THREE.MeshBasicMaterial({ color: hex })
    );
    dot.position.set(x, y, z);
    group.add(dot);
  });

  function resize() {
    const w = canvasWrap.clientWidth || 480;
    const h = Math.round(w * 0.62);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();

  let dragging = false;
  let lastX = 0;
  canvasWrap.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; });
  window.addEventListener("pointerup", () => { dragging = false; });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    group.rotation.y += (e.clientX - lastX) * 0.008;
    lastX = e.clientX;
  });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0;
  if (reduced) {
    group.rotation.y = 2.2;
    renderer.render(scene, camera);
  } else {
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!dragging) group.rotation.y += 0.0035;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);
  }

  return {
    destroy() {
      cancelAnimationFrame(raf);
      renderer.dispose();
    }
  };
}

function renderLab(lang) {
  const lab = LAB_LINEAGE[lang];
  document.getElementById("lab-head").innerHTML = `
    <div class="product-masthead__top">
      <span>${lab.kicker}</span>
      <span>2024.03 — 2026.11 · 8 ACADEMIC ARCHIVES &amp; OPEN PACKAGES</span>
    </div>
    <div class="product-masthead__grid">
      <h1 class="product-masthead__title" lang="en">R&amp;D Lab</h1>
      <p class="product-masthead__hook">${lab.titleHtml}</p>
    </div>
    <p style="margin-top: 1.15rem; max-width: 64ch; color: var(--muted);">${lab.lead}</p>
  `;

  function drawLineageInstrument() {
    const node = lab.nodes[activeNodeIdx] || lab.nodes[0];
    const linkedIds = NODE_PRODUCT_LINKS[node.id] || [];
    const inst = document.getElementById("lineage-instrument");

    const svgPaths = lab.nodes.map((n, idx) => {
      const y1 = 44 + idx * 54;
      const targets = NODE_PRODUCT_LINKS[n.id] || [];
      return TARGET_PRODUCTS.map((tp, tIdx) => {
        if (!targets.includes(tp.id)) return "";
        const y2 = 34 + tIdx * 48;
        const active = idx === activeNodeIdx;
        return `<path d="M 210 ${y1} C 310 ${y1}, 330 ${y2}, 426 ${y2}" fill="none" stroke="${active ? "#c82342" : "#2f323a"}" stroke-width="${active ? "2.2" : "1"}" opacity="${active ? "1" : "0.48"}"/>`;
      }).join("");
    }).join("");

    const svgLeftLabels = lab.nodes.map((n, idx) => {
      const y = 44 + idx * 54;
      const active = idx === activeNodeIdx;
      return `
        <g style="cursor:pointer" data-svg-node="${idx}">
          <circle cx="204" cy="${y}" r="${active ? 5 : 3}" fill="${active ? "#c82342" : "#686c77"}"/>
          <text x="192" y="${y + 4}" text-anchor="end" fill="${active ? "#f5f5f7" : "#9396a1"}" font-size="11.5" font-family="ui-monospace, Menlo, monospace">${n.id}</text>
        </g>
      `;
    }).join("");

    const svgRightLabels = TARGET_PRODUCTS.map((tp, tIdx) => {
      const y = 34 + tIdx * 48;
      const hit = linkedIds.includes(tp.id);
      return `
        <g>
          <circle cx="432" cy="${y}" r="${hit ? 5 : 3}" fill="${hit ? "#f5f5f7" : "#484b55"}"/>
          <text x="444" y="${y + 4}" fill="${hit ? "#f5f5f7" : "#898c97"}" font-size="11.5" font-weight="${hit ? "700" : "400"}" font-family="ui-monospace, Menlo, monospace">${tp.id}</text>
        </g>
      `;
    }).join("");

    inst.innerHTML = `
      <div class="instrument__bar">
        <span class="instrument__id">R&amp;D Lineage · Research to Product</span>
        <span class="instrument__status">${lang === "ko" ? "연구 노드를 선택해 상용 제품 연결 경로를 확인하세요" : "Select any research node to trace product transfer"}</span>
      </div>
      <h2 class="instrument__title">${lang === "ko" ? "기초 원리 구현 ↔ 상용 출하 프로덕트 연결 계측기" : "First-Principles Research ↔ Shipped Product Constellation"}</h2>
      <p class="instrument__desc">${lang === "ko" ? "외부 프레임워크를 블랙박스처럼 호출하는 대신, 작은 핵심 원리를 직접 구현해 본 경험이 실제 상용 제품과 자율 에이전트의 병목을 해결하는 직접적 도구가 되었습니다." : "Every foundational study below directly solved a bottleneck in one or more commercial releases or autonomous agents."}</p>

      <div class="lineage-layout">
        <div class="lineage-nodes" role="listbox" aria-label="Research nodes">
          ${lab.nodes.map((n, i) => `
            <button type="button" class="lineage-node ${i === activeNodeIdx ? "is-active" : ""}" data-idx="${i}">
              <span style="font-weight:650; font-size:0.92rem;">${n.name}</span>
              <span class="lineage-node__term">${n.term}</span>
            </button>
          `).join("")}
        </div>

        <div class="lineage-detail">
          <svg class="lineage-svg" viewBox="0 0 620 306" role="img" aria-label="Lineage connection diagram">
            ${svgPaths}
            ${svgLeftLabels}
            ${svgRightLabels}
          </svg>
          <div>
            <p class="lineage-meta-term">${node.term}</p>
            <h3 style="margin-top:0.35rem; font-size:1.15rem; color:#faf8f4;">${node.name}</h3>
            <p style="margin-top:0.55rem; font-size:0.92rem; color:#bbb6ac;">${node.summary}</p>
            <p class="lineage-meta-fact">${node.codeFact}</p>
            <div class="lineage-meta-links">
              ${TARGET_PRODUCTS.filter((tp) => linkedIds.includes(tp.id)).map((tp) => `
                <a href="${withStateHref(`./products/${tp.slug}.html`, lang)}">→ ${tp.id}</a>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    inst.querySelectorAll("[data-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeNodeIdx = Number(btn.dataset.idx);
        drawLineageInstrument();
      });
    });
    inst.querySelectorAll("[data-svg-node]").forEach((g) => {
      g.addEventListener("click", () => {
        activeNodeIdx = Number(g.dataset.svgNode);
        drawLineageInstrument();
      });
    });
  }
  drawLineageInstrument();

  // WAVY Live App Store Showcase + Interactive 3D Globe
  const wavyMount = document.getElementById("wavy-showcase");
  wavyMount.innerHTML = `
    <header class="section-head" data-reveal>
      <p class="section-kicker">Shipped Archive · WAVY</p>
      <div>
        <h2 class="section-title">${lang === "ko" ? "사회의 거대한 물결과 <em>오늘 내 안의 한 단어.</em>" : "Collective global currents and <em>your single word today.</em>"}</h2>
        <p class="section-lead">${lang === "ko"
          ? "App Store 출시작 WAVY(6805607470)는 하루 딱 한 번 가장 마음이 가는 단어를 기록하면, 전 세계의 오늘과 내 관심사가 522KB 완전 오프라인 Three.js 3D 구체 위에서 만나는 서비스입니다."
          : "Shipped on the App Store (6805607470), WAVY invites one honest word per day — mapping personal focus onto a 522 KB self-contained offline Three.js globe across 10 languages including Arabic and Hebrew RTL."}</p>
      </div>
    </header>

    <div class="lineup-row" style="border-top:1px solid var(--rule-strong);" data-reveal>
      <div class="lineup-meta">
        <p class="section-kicker" style="padding-top:0;">App Store Live · 6805607470</p>
        <h3 class="lineup-meta__name" style="margin-top:0.5rem;">WAVY</h3>
        <p class="lineup-meta__domain">${lang === "ko" ? "일일 관심사 기록 · 글로벌 3D 구체" : "Daily Word Archive · Offline 3D Globe"}</p>
        <div class="inst-canvas-stage" id="wavy-mini-globe" style="margin-top:1.25rem;" title="Drag to rotate 3D globe"></div>
        <p style="margin-top:0.5rem; font-family:var(--font-mono); font-size:0.72rem; color:var(--muted);">
          ${lang === "ko" ? "드래그하여 오프라인 Three.js 구체 원형을 회전해 보세요" : "Drag to rotate live Three.js pulse sphere"}
        </p>
      </div>

      <figure class="lineup-visual">
        <picture>
          <source type="image/webp" srcset="./assets/studio/wavy-studio.webp">
          <img src="./assets/studio/wavy-studio.jpg" width="1440" height="900" loading="lazy" alt="WAVY studio hardware showcase">
        </picture>
      </figure>

      <div class="lineup-story">
        <p class="lineup-story__lens">${lang === "ko" ? "서버리스 무결성 · 오프라인 3D 시각화" : "SERVERLESS INTEGRITY · OFFLINE 3D"}</p>
        <p class="lineup-story__hook">${lang === "ko" ? "별도 백엔드 없이도 1일 1제출 무결성과 글로벌 10개 국어(RTL 포함)를 지킨 아키텍처." : "Zero-backend 1-per-day submission integrity across 10 languages including Arabic & Hebrew RTL."}</p>
        <ul class="lineup-metrics">
          <li>· ${lang === "ko" ? "CloudKit 결정론적 ID (sub_{userID}_{yyyy-MM-dd}) 중복 방지" : "Deterministic CloudKit IDs preventing duplicates across reinstalls"}</li>
          <li>· ${lang === "ko" ? "522 KB 로컬 esbuild 번들 (Three.js + d3-geo + Natural Earth)" : "522 KB local Three.js + d3-geo + Natural Earth offline globe"}</li>
          <li>· ${lang === "ko" ? "보수적 Unicode NFC 정규화 · 43건 자동 테스트 (RTL 포함)" : "Conservative Unicode NFC normalization · 43 automated tests"}</li>
        </ul>
      </div>
    </div>
  `;

  globeController = mountMiniGlobe(document.getElementById("wavy-mini-globe"));
  observeReveals(document);
  bindMagnetic(document);
}

const shell = renderShell({
  activePage: "lab",
  basePath: ".",
  stageHeader: false,
  onLangChange: (lang) => renderLab(lang)
});

renderLab(shell.getLang());
