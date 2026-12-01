import { renderShell, withStateHref } from "./site-shell.js";
import { STUDIO_CONTENT } from "./data/studio-content.js";
import { PROJECTS } from "./data/projects-content.js";
import { mountHeroField } from "./demos/hero-field.js";
import { observeReveals, bindMagnetic } from "./motion.js";

let activeFieldMode = 0;
let activeScrubDomain = 0;
let activeScrubLens = "mardy"; // "mardy" | "typical"
let scrubPct = 50;
let activeManifestIdx = 0;
let activeSpotlightIdx = 0;
let activeDivisionIdx = 0;
let fieldController = null;
let keyBound = false;
let triadScrollCleanup = null;
let homeAnimCleanup = null;

const SPOTLIGHT_VISUALS = {
  "weashion": { webp: "assets/studio/weashion-studio.webp", jpg: "assets/studio/weashion-studio.jpg" },
  "yugen": { webp: "assets/studio/yugen-studio.webp", jpg: "assets/studio/yugen-studio.jpg" },
  "rival": { webp: "assets/studio/rival-studio.webp", jpg: "assets/studio/rival-studio.jpg" },
  "project-null": { webp: "assets/screens/null_wanderer.webp", jpg: "assets/screens/null_wanderer.png" },
  "stack112": { webp: "assets/studio/stack112-studio.webp", jpg: "assets/studio/stack112-studio.jpg" },
  "design-agent": { webp: "assets/studio/design-agent-studio.webp", jpg: "assets/studio/design-agent-studio.jpg" }
};

const TRANSLATION_VECTORS = {
  "weashion": { dir: "OUT → IN", ko: "OUT → IN · 3D 물리 → 착용 여유", en: "OUT → IN · 3D Physics → Fit" },
  "yugen": { dir: "IN → OUT", ko: "IN → OUT · 색채 → 감정 해설", en: "IN → OUT · Color → Reflection" },
  "rival": { dir: "IN → OUT", ko: "IN → OUT · 습관 → 전투 리듬", en: "IN → OUT · Habits → Rhythm" },
  "project-null": { dir: "OUT → IN", ko: "OUT → IN · 3D 빛 → ASCII", en: "OUT → IN · 3D Light → ASCII" },
  "stack112": { dir: "OUT → IN", ko: "OUT → IN · 판례 → 근거 학습", en: "OUT → IN · Law → Grounded Study" },
  "design-agent": { dir: "IN → OUT", ko: "IN → OUT · 취향 → 조형 좌표", en: "IN → OUT · Taste → 8-Axis UI" }
};

function readCssTokens() {
  const s = getComputedStyle(document.documentElement);
  const pick = (k, fb) => (s.getPropertyValue(k) || "").trim() || fb;
  return {
    accent: pick("--vermilion", "#7c0e24"),
    accentBright: pick("--vermilion-bright", "#c82342"),
    muted: pick("--muted", "#555863"),
    rule: pick("--rule", "rgba(11,12,15,0.14)"),
    ink: pick("--ink", "#0b0c0f")
  };
}

function renderPage(lang) {
  if (homeAnimCleanup) {
    homeAnimCleanup();
    homeAnimCleanup = null;
  }

  const s = STUDIO_CONTENT[lang];
  document.title = lang === "ko"
    ? "MardyBum — 말로 표현되지 않은 것을 이해하다"
    : "MardyBum — Understanding the Unspoken.";

  // =========================================================================
  // Scene 01: Chiaroscuro 3D Monolith Hero (Layout & Sculpture Preserved 100%)
  // =========================================================================
  document.getElementById("hero-kr").textContent = lang === "ko"
    ? "사람이 느끼는 것을 대신 정의하지 않고, 스스로 이해할 수 있도록 돕습니다."
    : "Never defining what you feel on your behalf — helping you understand it yourself.";

  const modes = s.hero.fieldModes;
  const coordModeEl = document.getElementById("hero-coord-mode");

  const lensBar = document.getElementById("hero-lens-bar");
  lensBar.innerHTML = `
    <div class="hero-mode-pills" role="group" aria-label="Sculpture lighting and structure mode">
      ${modes.map((m, i) => `
        <button type="button" class="hero-mode-btn" data-mode="${i}" data-magnetic data-magnetic-strength="3" aria-pressed="${i === activeFieldMode}">${m.label}</button>
      `).join("")}
    </div>
    <p class="hero-mode-caption" id="hero-mode-caption" aria-live="polite"></p>
  `;

  const modeCaptionEl = document.getElementById("hero-mode-caption");
  function syncHeroModeCopy() {
    const current = modes[activeFieldMode] || modes[0];
    if (modeCaptionEl) modeCaptionEl.textContent = current.caption;
    if (coordModeEl) coordModeEl.textContent = current.coord;
  }
  syncHeroModeCopy();

  lensBar.querySelectorAll(".hero-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFieldMode = Number(btn.dataset.mode);
      if (fieldController) fieldController.setMode(activeFieldMode);
      syncHeroModeCopy();
      lensBar.querySelectorAll(".hero-mode-btn").forEach((b, idx) => {
        b.setAttribute("aria-pressed", String(idx === activeFieldMode));
      });
    });
  });

  const corners = document.getElementById("hero-corners");
  corners.innerHTML = `
    <span>${lang === "ko" ? "세상의 전문 지식과 말 없는 개인의 감각을 왜곡 없이 번역하는 독립 스튜디오" : "An independent studio translating expertise and unspoken sensation without distortion"}</span>
    <span>${lang === "ko" ? "App Store 출시 5종 · 폐루프 DESIGN Agent · 상용 엔진 0" : "5 App Store Releases · Closed-Loop DESIGN Agent · 0 External Engines"}</span>
  `;

  // =========================================================================
  // Scene 02: Two-Way Translator Philosophy + Full-Width Optical Scrubber (Concept B)
  // =========================================================================
  const phil = s.philosophy;
  const sc = phil.scrubber;
  const philMount = document.getElementById("philosophy-mount");
  philMount.innerHTML = `
    <div class="origin-asymmetric">
      <div class="origin-sticky" data-reveal>
        <p class="origin-index-mark">${phil.originKicker}</p>
      </div>
      <div>
        <div data-reveal>
          <h2 class="origin-statement" id="origin-heading">${phil.originHeadline}</h2>
          <div class="origin-prose">
            ${phil.originParagraphs.map((p) => `<p>${p}</p>`).join("")}
          </div>
          <div class="translator-axes">
            ${phil.translatorAxes.map((ax) => `
              <div>
                <span class="translator-axis__kicker">${ax.kicker}</span>
                <p class="translator-axis__body">${ax.body}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>

    <!-- Concept B: Full-Width Optical Translation Scrubber -->
    <div class="scrubber-block" data-reveal>
      <div class="scrubber-head">
        <div>
          <span class="contrast-kicker">${sc.kicker}</span>
          <h3 class="scrubber-headline">${sc.headline}</h3>
        </div>
        <div class="contrast-switch" role="group" aria-label="Translation fidelity comparison">
          <button type="button" class="contrast-tab" data-lens="mardy" aria-pressed="${activeScrubLens === "mardy"}">${sc.mardyLabel}</button>
          <button type="button" class="contrast-tab" data-lens="typical" aria-pressed="${activeScrubLens === "typical"}">${sc.typicalLabel}</button>
        </div>
      </div>

      <div class="scrubber-controls">
        <div class="scrubber-domains" role="tablist" aria-label="Translation domains">
          ${sc.cases.map((cs, idx) => `
            <button type="button" role="tab" class="scrubber-domain-btn" data-sc-idx="${idx}" aria-selected="${idx === activeScrubDomain}">${cs.tab}</button>
          `).join("")}
        </div>
      </div>

      <div class="scrubber-stage ${activeScrubLens === "typical" ? "is-distorted" : ""}" id="scrubber-stage">
        <div class="scrubber-raw-bg" id="scrubber-raw-bg" style="width:${scrubPct}%"></div>
        <canvas class="scrubber-canvas" id="scrubber-canvas" aria-hidden="true"></canvas>

        <div class="scrubber-layer scrubber-layer--raw" id="scrubber-layer-raw" style="clip-path:inset(0 ${100 - scrubPct}% 0 0)">
          <div class="scrubber-layer__top">
            <span id="sc-raw-dir"></span>
            <span id="sc-raw-code"></span>
          </div>
          <div class="scrubber-layer__body">
            <p class="scrubber-layer__title" id="sc-raw-head"></p>
            <p class="scrubber-layer__desc" id="sc-raw-body"></p>
          </div>
          <div class="scrubber-layer__foot">
            <span>RAW SOURCE · UNFILTERED</span>
            <span id="sc-raw-anchor"></span>
          </div>
        </div>

        <div class="scrubber-layer scrubber-layer--out" id="scrubber-layer-out" style="clip-path:inset(0 0 0 ${scrubPct}%)">
          <div class="scrubber-layer__top">
            <span id="sc-out-kicker"></span>
            <span id="sc-out-badge"></span>
          </div>
          <div class="scrubber-layer__body">
            <p class="scrubber-layer__title" id="sc-out-head"></p>
            <p class="scrubber-layer__desc" id="sc-out-body"></p>
          </div>
          <div class="scrubber-layer__foot">
            <span id="sc-out-trace"></span>
            <span class="scrubber-verdict" id="sc-out-verdict"></span>
          </div>
        </div>

        <div class="scrubber-razor" id="scrubber-razor" style="left:${scrubPct}%">
          <div class="scrubber-knob" aria-hidden="true">◁ SCAN ▷</div>
        </div>
      </div>

      <div class="scrubber-bar">
        <span>${sc.hint}</span>
        <div class="scrubber-range-wrap">
          <input type="range" class="scrubber-range" id="scrubber-range" min="14" max="86" value="${Math.round(scrubPct)}" aria-label="${lang === "ko" ? "광학 번역 스캐너 위치" : "Optical translation lens position"}">
          <span id="scrubber-pct" style="font-variant-numeric:tabular-nums; color:var(--ink); min-width:2.5rem; text-align:right;">${Math.round(scrubPct)}%</span>
        </div>
      </div>
    </div>

    <div class="triad-wrap" id="triad-wrap">
      <svg class="triad-svg" id="triad-svg" aria-hidden="true">
        <path id="triad-path-bg" fill="none" stroke="var(--rule)" stroke-width="1" stroke-dasharray="4 4"></path>
        <path id="triad-path-live" fill="none" stroke="var(--vermilion)" stroke-width="1.5"></path>
      </svg>
      <div class="staggered-triad">
        ${phil.triad.map((item, idx) => `
          <article class="staggered-node staggered-node--${idx + 1}" data-triad-node="${idx}" data-reveal data-reveal-order="${idx}">
            <div class="staggered-node__meta">
              <span class="staggered-node__num">(${item.num})</span>
              <span class="staggered-node__en" lang="en">${item.en}</span>
            </div>
            <h3 class="staggered-node__title">${item.name}</h3>
            <div class="staggered-node__tags">
              ${item.tags.map((tg) => `<span>· ${tg}</span>`).join("")}
            </div>
            <p class="staggered-node__body">${item.desc}</p>
          </article>
        `).join("")}
      </div>
    </div>

    <div class="principles-strip" data-reveal>
      <p class="origin-index-mark">${lang === "ko" ? "경계의 세 원칙" : "Three Principles"}</p>
      <div>
        <p class="contrast-kicker" style="margin-bottom:1.1rem;">${phil.principlesKicker}</p>
        <ul class="principles-list">
          ${phil.principles.map((pr) => `<li><span>${pr.num}</span><div>${pr.text}</div></li>`).join("")}
        </ul>
      </div>
    </div>

    <div class="manifest-block" data-reveal>
      <p class="origin-index-mark">${lang === "ko" ? "철학의 실제 적용" : "Philosophy in Practice"}</p>
      <div>
        <p class="contrast-kicker">${phil.manifestation.kicker}</p>
        <h3 style="margin-top:0.55rem; font-size:clamp(1.45rem, 2.4vw, 2.15rem); font-weight:740; letter-spacing:-0.032em; line-height:1.22;">${phil.manifestation.headline}</h3>
        <p style="margin-top:0.75rem; color:var(--muted); font-size:0.96rem; max-width:56ch;">${phil.manifestation.lead}</p>
        <div class="manifest-tabs" role="tablist" aria-label="Philosophy across products">
          ${phil.manifestation.items.map((it, idx) => `
            <button type="button" role="tab" class="manifest-tab" data-man="${idx}" aria-selected="${idx === activeManifestIdx}">${it.name}</button>
          `).join("")}
        </div>
        <div id="manifest-readout-mount"></div>
      </div>
    </div>
  `;

  // Scrubber Logic & HiDPI Optical Canvas
  const scrubStage = document.getElementById("scrubber-stage");
  const scrubRawBg = document.getElementById("scrubber-raw-bg");
  const scrubCanvas = document.getElementById("scrubber-canvas");
  const scrubLayerRaw = document.getElementById("scrubber-layer-raw");
  const scrubLayerOut = document.getElementById("scrubber-layer-out");
  const scrubRazor = document.getElementById("scrubber-razor");
  const scrubRange = document.getElementById("scrubber-range");
  const scrubPctEl = document.getElementById("scrubber-pct");

  function syncScrubberContent() {
    const cs = sc.cases[activeScrubDomain] || sc.cases[0];
    const distorted = activeScrubLens === "typical";
    scrubStage.classList.toggle("is-distorted", distorted);

    document.getElementById("sc-raw-dir").textContent = cs.dir;
    document.getElementById("sc-raw-code").textContent = cs.code;
    document.getElementById("sc-raw-head").textContent = cs.rawHead;
    document.getElementById("sc-raw-body").textContent = cs.rawBody;
    document.getElementById("sc-raw-anchor").textContent = cs.anchor;

    document.getElementById("sc-out-kicker").textContent = distorted ? cs.errKicker : cs.okKicker;
    document.getElementById("sc-out-badge").textContent = distorted ? cs.errBadge : cs.okBadge;
    document.getElementById("sc-out-head").textContent = distorted ? cs.errHead : cs.okHead;
    document.getElementById("sc-out-body").textContent = distorted ? cs.errBody : cs.okBody;
    document.getElementById("sc-out-trace").textContent = distorted ? cs.errTrace : cs.okTrace;
    document.getElementById("sc-out-verdict").textContent = distorted ? cs.errVerdict : cs.okVerdict;
  }

  function syncScrubberSplit() {
    scrubRawBg.style.width = `${scrubPct}%`;
    scrubLayerRaw.style.clipPath = `inset(0 ${100 - scrubPct}% 0 0)`;
    scrubLayerOut.style.clipPath = `inset(0 0 0 ${scrubPct}%)`;
    scrubRazor.style.left = `${scrubPct}%`;
    scrubRange.value = String(Math.round(scrubPct));
    scrubPctEl.textContent = `${Math.round(scrubPct)}%`;
  }

  let scrubDragging = false;
  const setScrubFromX = (clientX) => {
    const rect = scrubStage.getBoundingClientRect();
    if (!rect.width) return;
    scrubPct = Math.max(14, Math.min(86, ((clientX - rect.left) / rect.width) * 100));
    syncScrubberSplit();
  };

  scrubStage.addEventListener("pointerdown", (e) => {
    scrubDragging = true;
    scrubStage.setPointerCapture(e.pointerId);
    setScrubFromX(e.clientX);
  });
  scrubStage.addEventListener("pointermove", (e) => {
    if (scrubDragging) setScrubFromX(e.clientX);
  });
  scrubStage.addEventListener("pointerup", () => { scrubDragging = false; });
  scrubStage.addEventListener("pointercancel", () => { scrubDragging = false; });

  scrubRange.addEventListener("input", (e) => {
    scrubPct = Number(e.target.value);
    syncScrubberSplit();
  });

  philMount.querySelectorAll(".contrast-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeScrubLens = btn.dataset.lens;
      philMount.querySelectorAll(".contrast-tab").forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.lens === activeScrubLens));
      });
      syncScrubberContent();
    });
  });

  philMount.querySelectorAll(".scrubber-domain-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeScrubDomain = Number(btn.dataset.scIdx);
      philMount.querySelectorAll(".scrubber-domain-btn").forEach((b, idx) => {
        b.setAttribute("aria-selected", String(idx === activeScrubDomain));
      });
      syncScrubberContent();
    });
  });

  syncScrubberContent();
  syncScrubberSplit();

  function drawManifest() {
    const it = phil.manifestation.items[activeManifestIdx] || phil.manifestation.items[0];
    const mount = document.getElementById("manifest-readout-mount");
    mount.innerHTML = `
      <div class="manifest-readout">
        <span class="manifest-readout__feeling">${it.feeling}</span>
        <span class="manifest-readout__medium">${it.medium}</span>
        <a class="text-action" href="${withStateHref(`./products/${it.slug}.html`, lang)}" data-magnetic>${phil.manifestation.cta}</a>
      </div>
    `;
    bindMagnetic(mount);
  }
  drawManifest();

  philMount.querySelectorAll(".manifest-tab").forEach((btn) => {
    const activate = () => {
      const next = Number(btn.dataset.man);
      if (next === activeManifestIdx) return;
      activeManifestIdx = next;
      philMount.querySelectorAll(".manifest-tab").forEach((b, idx) => {
        b.setAttribute("aria-selected", String(idx === activeManifestIdx));
      });
      drawManifest();
    };
    btn.addEventListener("click", activate);
    btn.addEventListener("pointerenter", activate);
  });

  // Scroll-drawn 1px Burgundy SVG Bezier path linking the 3 diagonal triad nodes
  if (triadScrollCleanup) {
    triadScrollCleanup();
    triadScrollCleanup = null;
  }
  const triadWrap = document.getElementById("triad-wrap");
  const triadSvg = document.getElementById("triad-svg");
  const pathBg = document.getElementById("triad-path-bg");
  const pathLive = document.getElementById("triad-path-live");
  const triadNodes = Array.from(philMount.querySelectorAll("[data-triad-node]"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (triadWrap && triadSvg && pathBg && pathLive && triadNodes.length === 3) {
    let totalLen = 0;

    const layoutPath = () => {
      const wr = triadWrap.getBoundingClientRect();
      if (wr.width < 10) return;
      triadSvg.setAttribute("viewBox", `0 0 ${wr.width} ${wr.height}`);
      const boxes = triadNodes.map((n) => ({
        left: n.offsetLeft,
        right: n.offsetLeft + n.offsetWidth,
        top: n.offsetTop,
        bottom: n.offsetTop + n.offsetHeight
      }));
      const [b1, b2, b3] = boxes;
      const p0x = b1.right + 14;
      const p0y = b1.top;
      const p1x = b2.left - 18;
      const p1y = b2.top;
      const p2y = Math.min(b2.bottom + 14, b3.top - 28);
      const p3x = b3.left;
      const p3y = b3.top;
      const midX1 = (p0x + p1x) / 2;
      const midY2 = (p2y + p3y) / 2;
      const d = `M ${p0x} ${p0y} C ${midX1} ${p0y}, ${midX1} ${p1y}, ${p1x} ${p1y} L ${p1x} ${p2y} C ${p1x} ${midY2}, ${p3x} ${midY2}, ${p3x} ${p3y}`;
      pathBg.setAttribute("d", d);
      pathLive.setAttribute("d", d);
      totalLen = pathLive.getTotalLength();
      pathLive.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        pathLive.style.strokeDashoffset = "0";
        triadNodes.forEach((n) => n.classList.add("is-active"));
      }
    };

    const updateScroll = () => {
      if (reducedMotion || !totalLen) return;
      const wr = triadWrap.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, (vh * 0.72 - wr.top) / Math.max(wr.height * 0.78, 1)));
      pathLive.style.strokeDashoffset = `${(totalLen * (1 - progress)).toFixed(1)}`;
      triadNodes[0].classList.toggle("is-active", progress > 0.04);
      triadNodes[1].classList.toggle("is-active", progress > 0.44);
      triadNodes[2].classList.toggle("is-active", progress > 0.82);
    };

    let rafLock = false;
    const onScroll = () => {
      if (rafLock) return;
      rafLock = true;
      requestAnimationFrame(() => {
        rafLock = false;
        updateScroll();
      });
    };
    const onResize = () => { layoutPath(); updateScroll(); };

    layoutPath();
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    triadScrollCleanup = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }

  // =========================================================================
  // Scene 03: Optical Aperture Spotlight Stage + Translation Vector Directory
  // =========================================================================
  function drawSpotlight() {
    const proj = PROJECTS[activeSpotlightIdx] || PROJECTS[0];
    const p = proj[lang];
    const vis = SPOTLIGHT_VISUALS[proj.slug] || { webp: proj.heroImg, jpg: proj.heroFallback };
    const vec = TRANSLATION_VECTORS[proj.slug];
    const detailHref = withStateHref(`./products/${proj.slug}.html`, lang);

    const wm = document.getElementById("spotlight-watermark");
    if (wm) {
      wm.textContent = p.name.split("·")[0].trim();
    }

    const mount = document.getElementById("spotlight-mount");
    mount.innerHTML = `
      <div class="spotlight-grid">
        <div>
          <p class="spotlight-eyebrow">(${proj.order}) ${p.lens}</p>
          <h2 class="spotlight-title" id="spotlight-heading">${p.name}</h2>
          <p class="spotlight-domain">${p.domain}</p>
          ${vec ? `<div class="spotlight-vector-tag">${vec[lang]}</div>` : ""}
          <p class="spotlight-hook">${p.hook}</p>
        </div>

        <figure class="spotlight-visual">
          <span class="spotlight-reticle spotlight-reticle--tl" aria-hidden="true">+</span>
          <span class="spotlight-reticle spotlight-reticle--tr" aria-hidden="true">+</span>
          <span class="spotlight-reticle spotlight-reticle--bl" aria-hidden="true">+</span>
          <span class="spotlight-reticle spotlight-reticle--br" aria-hidden="true">+</span>
          <div class="spotlight-ring" aria-hidden="true"></div>
          <a href="${detailHref}" aria-label="${p.name}">
            <picture>
              <source type="image/webp" srcset="./${vis.webp}">
              <img src="./${vis.jpg}" width="1440" height="900" alt="${p.name}">
            </picture>
          </a>
        </figure>

        <div class="spotlight-right">
          <ul class="spotlight-metrics">
            ${p.metrics.map((m) => `<li><span>${m}</span></li>`).join("")}
          </ul>
          <div class="spotlight-links">
            <a class="text-action" href="${detailHref}" data-magnetic style="color:#ffffff;">
              ${lang === "ko" ? "상세 스토리 & 인터랙티브 체험" : "Open Story & Live Stage"}
            </a>
            ${proj.appStoreUrl ? `<a class="text-action text-action--muted" href="${proj.appStoreUrl}" target="_blank" rel="noopener">App Store</a>` : ""}
            ${!proj.appStoreUrl && proj.repoUrl ? `<a class="text-action text-action--muted" href="${proj.repoUrl}" target="_blank" rel="noopener">GitHub</a>` : ""}
          </div>
        </div>
      </div>

      <div class="spotlight-pager">
        <div class="pedestal-nums" role="tablist" aria-label="Featured works">
          ${PROJECTS.map((item, idx) => `
            <button type="button" role="tab" class="pedestal-btn" data-ped="${idx}" aria-selected="${idx === activeSpotlightIdx}">
              ${item.order} <span style="font-family:var(--font-sans); font-size:0.8rem;">${item[lang].name.split("·")[0].trim()}</span>
            </button>
          `).join("")}
        </div>
        <div class="spotlight-nav-arrows">
          <span style="font-size:0.8rem; color:var(--obsidian-muted);">${p.status}</span>
          <button type="button" class="spotlight-step-btn" id="spot-prev" aria-label="${lang === "ko" ? "이전 작품" : "Previous work"}">←</button>
          <button type="button" class="spotlight-step-btn" id="spot-next" aria-label="${lang === "ko" ? "다음 작품" : "Next work"}">→</button>
        </div>
      </div>
    `;

    mount.querySelectorAll("[data-ped]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSpotlightIdx = Number(btn.dataset.ped);
        drawSpotlight();
      });
    });

    mount.querySelector("#spot-prev")?.addEventListener("click", () => {
      activeSpotlightIdx = (activeSpotlightIdx - 1 + PROJECTS.length) % PROJECTS.length;
      drawSpotlight();
    });
    mount.querySelector("#spot-next")?.addEventListener("click", () => {
      activeSpotlightIdx = (activeSpotlightIdx + 1) % PROJECTS.length;
      drawSpotlight();
    });

    bindMagnetic(mount);
  }
  drawSpotlight();

  if (!keyBound) {
    keyBound = true;
    window.addEventListener("keydown", (e) => {
      const worksEl = document.getElementById("works");
      if (!worksEl) return;
      const r = worksEl.getBoundingClientRect();
      const inView = r.top < window.innerHeight * 0.7 && r.bottom > window.innerHeight * 0.3;
      if (!inView) return;
      if (e.key === "ArrowRight") {
        activeSpotlightIdx = (activeSpotlightIdx + 1) % PROJECTS.length;
        drawSpotlight();
      } else if (e.key === "ArrowLeft") {
        activeSpotlightIdx = (activeSpotlightIdx - 1 + PROJECTS.length) % PROJECTS.length;
        drawSpotlight();
      }
    });
  }

  // Editorial Directory with Translation Vector Tags & Floating Hover Preview
  const dirMount = document.getElementById("directory-mount");
  dirMount.innerHTML = `
    <div class="editorial-index__head" data-reveal>
      <p class="origin-index-mark">${lang === "ko" ? "전체 라인업 번역 색인 (01 — 06)" : "Complete Lineup Translation Index (01 — 06)"}</p>
      <span style="font-size:0.84rem; color:var(--muted);">
        ${lang === "ko" ? "각 항목을 눌러 인터랙티브 체험과 설계 노트를 확인하세요" : "Select any release for live interactive instrumentation & dossier"}
      </span>
    </div>
    <div class="directory-shell">
      ${PROJECTS.map((proj, idx) => {
        const p = proj[lang];
        const vec = TRANSLATION_VECTORS[proj.slug];
        const href = withStateHref(`./products/${proj.slug}.html`, lang);
        return `
          <a class="index-row" href="${href}" data-dir-idx="${idx}" data-reveal data-reveal-order="${idx % 4}">
            <span class="index-row__num">(${proj.order})</span>
            <strong class="index-row__name">${p.name}</strong>
            <span class="index-row__desc">${p.domain}</span>
            <span class="index-row__vec">${vec ? vec.dir : ""}</span>
            <span class="index-row__status">${lang === "ko" ? "살펴보기" : "Explore"}</span>
          </a>
        `;
      }).join("")}
    </div>
  `;

  // Floating studio thumbnail preview on hover (desktop fine pointer only)
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer && !reducedMotion) {
    let preview = document.querySelector(".directory-preview");
    if (!preview) {
      preview = document.createElement("div");
      preview.className = "directory-preview";
      preview.setAttribute("aria-hidden", "true");
      preview.innerHTML = `<img alt="" width="480" height="300">`;
      document.body.appendChild(preview);
    }
    const previewImg = preview.querySelector("img");

    dirMount.querySelectorAll(".index-row").forEach((row) => {
      const idx = Number(row.dataset.dirIdx);
      const proj = PROJECTS[idx];
      const vis = SPOTLIGHT_VISUALS[proj.slug] || { webp: proj.heroImg, jpg: proj.heroFallback };

      row.addEventListener("pointerenter", () => {
        previewImg.src = `./${vis.webp}`;
        preview.classList.add("is-open");
      });
      row.addEventListener("pointermove", (e) => {
        const x = Math.min(window.innerWidth - 296, e.clientX + 28);
        const y = Math.max(80, Math.min(window.innerHeight - 200, e.clientY - 85));
        preview.style.transform = `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, 0) scale(1)`;
      });
      row.addEventListener("pointerleave", () => {
        preview.classList.remove("is-open");
      });
    });
  }

  // =========================================================================
  // Scene 04: Swiss Architectural Split + Division Ratio + Live 8-Axis Canvas + 6 Principles
  // =========================================================================
  function drawSwissSplit() {
    const div = s.divisions;
    const current = div.items[activeDivisionIdx];
    const left = document.getElementById("swiss-left");
    const outPct = current.outPct ?? 50;
    const inPct = 100 - outPct;

    left.innerHTML = `
      <p class="origin-index-mark" style="margin-bottom:1.5rem;">${lang === "ko" ? "세 개의 전문 디비전" : "Three Specialized Divisions"}</p>
      <div role="tablist" aria-label="Studio divisions" style="display:grid; gap:0.25rem;">
        ${div.items.map((item, idx) => `
          <button type="button" role="tab" class="division-trigger" data-div="${idx}" aria-selected="${idx === activeDivisionIdx}" lang="en">
            <span class="division-trigger__idx">0${idx + 1}</span>
            <span>${item.name}</span>
          </button>
        `).join("")}
      </div>

      <div class="division-detail">
        <h3 style="font-size:1.3rem; font-weight:720; line-height:1.38;">${current.headline}</h3>
        <p style="margin-top:0.75rem; color:var(--muted); font-size:0.96rem;">${current.summary}</p>
        <div class="division-ratio">
          <div class="division-ratio__head">
            <span>${lang === "ko" ? "바깥→안 · 전문 지식" : "OUT→IN · Expertise"}</span>
            <span style="color:var(--ink); font-weight:700;">${outPct}% / ${inPct}%</span>
            <span>${lang === "ko" ? "안→바깥 · 감각 구조" : "IN→OUT · Sensation"}</span>
          </div>
          <div class="division-ratio__track" aria-hidden="true">
            <div class="division-ratio__out" style="width:${outPct}%"></div>
            <div class="division-ratio__in" style="width:${inPct}%"></div>
          </div>
        </div>
        <div style="margin-top:1.5rem; display:flex; flex-wrap:wrap; gap:1rem 2rem;">
          <a class="text-action" href="${withStateHref(`./divisions.html?track=${current.id}`, lang)}" data-magnetic>${current.exploreLabel}</a>
          <a class="text-action text-action--muted" href="./${current.pdf}" target="_blank" rel="noopener">${current.pdfLabel}</a>
        </div>
      </div>
    `;

    left.querySelectorAll(".division-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDivisionIdx = Number(btn.dataset.div);
        drawSwissSplit();
      });
    });
    bindMagnetic(left);
  }
  drawSwissSplit();

  const dh = s.designHighlight;
  document.getElementById("swiss-right").innerHTML = `
    <div class="swiss-vermilion-block" id="swiss-da-block" data-reveal>
      <canvas class="swiss-vermilion-emblem" id="swiss-oct-canvas" aria-hidden="true"></canvas>
      <div>
        <p style="font-family:var(--font-mono); font-size:0.78rem; letter-spacing:0.03em; opacity:0.88;">
          ${dh.kicker}
        </p>
        <h2 style="margin-top:0.75rem;">${dh.title}</h2>
        <p style="margin-top:1rem; font-size:0.94rem; line-height:1.72; opacity:0.92; max-width:46ch;">
          ${dh.lead}
        </p>
        <ul class="swiss-vermilion-points">
          ${dh.points.map((pt) => `<li><span>${pt.num}</span><div>${pt.text}</div></li>`).join("")}
        </ul>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:0.85rem 1.85rem;">
        <a class="text-action" href="${withStateHref("./products/design-agent.html", lang)}" data-magnetic style="color:#ffffff;">${dh.ctaDetail}</a>
        <a class="text-action" href="${withStateHref("./lab.html", lang)}" style="color:rgba(255,255,255,0.84); font-weight:500;">${dh.ctaLab}</a>
        <a class="text-action" href="https://www.npmjs.com/package/@acertainromance401/design-mcp" target="_blank" rel="noopener" style="color:rgba(255,255,255,0.76); font-weight:500;">${dh.ctaNpm}</a>
      </div>
    </div>

    <div class="swiss-dark-tile" data-reveal>
      <p style="font-family:var(--font-sans); font-weight:600; font-size:0.84rem; letter-spacing:0.02em; color:var(--obsidian-muted); margin-bottom:1.05rem;">
        ${lang === "ko" ? "MardyBum의 여섯 가지 기준" : "Six Studio Principles"}
      </p>
      <ul style="display:grid; gap:0.68rem; font-size:0.9rem; color:#e6e7ec;">
        ${s.philosophy.values.map((v, i) => `
          <li style="${i === 5 ? "padding-top:0.65rem; border-top:1px solid rgba(242,242,244,0.12);" : ""}">
            <span style="color:var(--vermilion-bright); font-family:var(--font-mono); font-size:0.78rem; margin-right:0.6rem;">${v.idx}</span>${v.title}
          </li>
        `).join("")}
      </ul>
    </div>
  `;

  // Unified Lightweight Animation Loop for Optical Scrubber Canvas & Live 8-Axis Octagon Canvas
  const octBlock = document.getElementById("swiss-da-block");
  const octCanvas = document.getElementById("swiss-oct-canvas");
  let octPtr = { x: 0.68, y: 0.35 };
  let phase = 0;
  let rafId = 0;

  if (octBlock) {
    octBlock.addEventListener("pointermove", (e) => {
      const r = octBlock.getBoundingClientRect();
      if (!r.width || !r.height) return;
      octPtr.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      octPtr.y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    });
  }

  function drawScrubberOptical() {
    if (!scrubCanvas || !scrubStage) return;
    const rect = scrubStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const tw = Math.round(rect.width * dpr);
    const th = Math.round(rect.height * dpr);
    if (scrubCanvas.width !== tw || scrubCanvas.height !== th) {
      scrubCanvas.width = tw;
      scrubCanvas.height = th;
    }
    const ctx = scrubCanvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const tok = readCssTokens();
    const splitX = (scrubPct / 100) * rect.width;
    const distorted = activeScrubLens === "typical";
    const lineCol = distorted ? tok.muted : tok.accent;

    // Top & bottom optical calibration ruler
    ctx.strokeStyle = tok.rule;
    ctx.lineWidth = 1;
    for (let x = 18; x < rect.width; x += 24) {
      const major = (x - 18) % 96 === 0;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x, major ? 8 : 4);
      ctx.moveTo(x, rect.height); ctx.lineTo(x, rect.height - (major ? 8 : 4));
      ctx.stroke();
    }

    // Left (Raw): subtle uncalibrated wave harmonics
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, rect.height);
    ctx.clip();
    ctx.strokeStyle = tok.muted;
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 4; i++) {
      const by = rect.height * (0.22 + i * 0.18);
      ctx.beginPath();
      for (let x = 0; x <= splitX + 6; x += 8) {
        const y = by + Math.sin(x * 0.022 + phase + i * 1.25) * 10 + Math.cos(x * 0.052 - phase * 0.55 + i) * 3.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Right (Translated): aligned burgundy optical lock rays or refracted broken lines
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, rect.width - splitX, rect.height);
    ctx.clip();
    ctx.strokeStyle = lineCol;
    ctx.globalAlpha = distorted ? 0.24 : 0.22;
    for (let i = 0; i < 4; i++) {
      const y = rect.height * (0.22 + i * 0.18);
      ctx.beginPath();
      ctx.moveTo(splitX, y);
      if (!distorted) {
        ctx.lineTo(rect.width, y);
      } else {
        ctx.lineTo(splitX + (rect.width - splitX) * 0.44, y + (i % 2 ? -18 : 20));
        ctx.lineTo(rect.width, y + (i % 2 ? 24 : -22));
      }
      ctx.stroke();
      ctx.fillStyle = lineCol;
      ctx.globalAlpha = distorted ? 0.45 : 0.72;
      ctx.beginPath();
      ctx.arc(splitX + 8, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = distorted ? 0.24 : 0.22;
    }
    ctx.restore();
    ctx.restore();
  }

  function drawOctagonCanvas() {
    if (!octCanvas) return;
    const rect = octCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const tw = Math.round(rect.width * dpr);
    const th = Math.round(rect.height * dpr);
    if (octCanvas.width !== tw || octCanvas.height !== th) {
      octCanvas.width = tw;
      octCanvas.height = th;
    }
    const ctx = octCanvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    const maxR = Math.min(rect.width, rect.height) * 0.43;

    const poly = (radii, stroke, fill, dashed) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const x = cx + Math.cos(ang) * radii[i];
        const y = cy + Math.sin(ang) * radii[i];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (dashed) ctx.setLineDash([3, 3]);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    };

    ctx.strokeStyle = "rgba(247,244,245,0.22)";
    ctx.lineWidth = 0.75;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
      ctx.stroke();
    }
    poly(Array(8).fill(maxR), "rgba(247,244,245,0.34)", null, false);
    poly(Array(8).fill(maxR * 0.62), "rgba(247,244,245,0.28)", null, true);

    const dx = (octPtr.x - 0.5) * 2;
    const dy = (octPtr.y - 0.5) * 2;
    const base = [0.85, 0.55, 0.90, 0.46, 0.80, 0.60, 0.86, 0.52];
    const liveR = base.map((v, i) => {
      const ang = (i * Math.PI) / 4 - Math.PI / 2;
      const shift = (Math.cos(ang) * dx + Math.sin(ang) * dy) * 0.14;
      const breathe = reducedMotion ? 0 : Math.sin(phase * 1.1 + i * 0.85) * 0.03;
      return Math.max(0.28, Math.min(0.96, v + shift + breathe)) * maxR;
    });

    poly(liveR, "rgba(247,244,245,0.88)", "rgba(247,244,245,0.16)", false);
    liveR.forEach((rad, i) => {
      const ang = (i * Math.PI) / 4 - Math.PI / 2;
      ctx.fillStyle = "#f7f4f5";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  const drawBothCanvases = () => {
    drawScrubberOptical();
    drawOctagonCanvas();
  };

  if (reducedMotion) {
    drawBothCanvases();
  } else {
    const tickFrame = () => {
      phase += 0.022;
      drawBothCanvases();
      rafId = requestAnimationFrame(tickFrame);
    };
    rafId = requestAnimationFrame(tickFrame);
  }

  const themeObserver = new MutationObserver(() => drawBothCanvases());
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("resize", drawBothCanvases, { passive: true });

  homeAnimCleanup = () => {
    cancelAnimationFrame(rafId);
    themeObserver.disconnect();
    window.removeEventListener("resize", drawBothCanvases);
  };

  observeReveals(document);
  bindMagnetic(document);
}

const shell = renderShell({
  activePage: "home",
  basePath: ".",
  stageHeader: true,
  onLangChange: (lang) => renderPage(lang)
});

fieldController = mountHeroField(document.getElementById("hero-webgl"));
renderPage(shell.getLang());
