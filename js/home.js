import { renderShell, withStateHref } from "./site-shell.js";
import { STUDIO_CONTENT } from "./data/studio-content.js";
import { PROJECTS } from "./data/projects-content.js";
import { mountHeroField } from "./demos/hero-field.js";
import { observeReveals, bindMagnetic } from "./motion.js";

let activeFieldMode = 0;
let activeContrastLens = "mardy";
let activeManifestIdx = 0;
let activeSpotlightIdx = 0;
let activeDivisionIdx = 0;
let fieldController = null;
let keyBound = false;
let triadScrollCleanup = null;

const SPOTLIGHT_VISUALS = {
  "weashion": { webp: "assets/studio/weashion-studio.webp", jpg: "assets/studio/weashion-studio.jpg" },
  "yugen": { webp: "assets/studio/yugen-studio.webp", jpg: "assets/studio/yugen-studio.jpg" },
  "rival": { webp: "assets/studio/rival-studio.webp", jpg: "assets/studio/rival-studio.jpg" },
  "project-null": { webp: "assets/screens/null_wanderer.webp", jpg: "assets/screens/null_wanderer.png" },
  "stack112": { webp: "assets/studio/stack112-studio.webp", jpg: "assets/studio/stack112-studio.jpg" },
  "design-agent": { webp: "assets/studio/design-agent-studio.webp", jpg: "assets/studio/design-agent-studio.jpg" }
};

function renderPage(lang) {
  const s = STUDIO_CONTENT[lang];
  document.title = lang === "ko"
    ? "MardyBum — 말로 표현되지 않은 것을 이해하다"
    : "MardyBum — Understanding the Unspoken.";

  // Scene 01: Chiaroscuro Hero (Centered monumental 3D sculpture + lens controls ABOVE the hairline)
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
    <span>${lang === "ko" ? "말로 표현하기 어려운 감각과 불편함을 기술과 디자인으로 구체화하는 독립 스튜디오" : "An independent product studio translating unspoken sensation into tactile software"}</span>
    <span>${lang === "ko" ? "App Store 출시 5종 · 폐루프 DESIGN Agent · 상용 엔진 0" : "5 App Store Releases · Closed-Loop DESIGN Agent · 0 External Engines"}</span>
  `;

  // Scene 02: 3-Act Studio Philosophy (Origin + Contrast Switch + Scroll-Drawn SVG Triad + Boundary Principles + 6-Product Mapping)
  const phil = s.philosophy;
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
        </div>

        <div class="contrast-block" data-reveal>
          <div class="contrast-head">
            <span class="contrast-kicker">${phil.contrast.kicker}</span>
            <div class="contrast-switch" role="group" aria-label="Perspective comparison">
              <button type="button" class="contrast-tab" data-lens="mardy" aria-pressed="${activeContrastLens === "mardy"}">${phil.contrast.mardyLabel}</button>
              <button type="button" class="contrast-tab" data-lens="typical" aria-pressed="${activeContrastLens === "typical"}">${phil.contrast.typicalLabel}</button>
            </div>
          </div>
          <div id="contrast-stage-mount"></div>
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

  function drawContrast() {
    const c = phil.contrast;
    const isMardy = activeContrastLens === "mardy";
    const mount = document.getElementById("contrast-stage-mount");
    mount.innerHTML = `
      <div class="contrast-stage ${isMardy ? "" : "is-typical"}">
        <p class="contrast-question">${isMardy ? c.mardyQuestion : c.typicalQuestion}</p>
        <p class="contrast-sub">${isMardy ? c.mardySub : c.typicalSub}</p>
        <div class="contrast-rows">
          ${c.rows.map((row) => `
            <div class="contrast-row">
              <span class="contrast-row__domain">${row.domain}</span>
              <span class="contrast-row__text">${isMardy ? row.mardy : row.typical}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }
  drawContrast();

  philMount.querySelectorAll(".contrast-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeContrastLens = btn.dataset.lens;
      philMount.querySelectorAll(".contrast-tab").forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.lens === activeContrastLens));
      });
      drawContrast();
    });
  });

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

  // Scroll-drawn 1px Vermilion SVG Bezier path linking the 3 diagonal triad nodes
  if (triadScrollCleanup) {
    triadScrollCleanup();
    triadScrollCleanup = null;
  }
  const triadWrap = document.getElementById("triad-wrap");
  const triadSvg = document.getElementById("triad-svg");
  const pathBg = document.getElementById("triad-path-bg");
  const pathLive = document.getElementById("triad-path-live");
  const triadNodes = Array.from(philMount.querySelectorAll("[data-triad-node]"));

  if (triadWrap && triadSvg && pathBg && pathLive && triadNodes.length === 3) {
    let totalLen = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      if (reduced) {
        pathLive.style.strokeDashoffset = "0";
        triadNodes.forEach((n) => n.classList.add("is-active"));
      }
    };

    const updateScroll = () => {
      if (reduced || !totalLen) return;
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

  // Scene 03: Dual-Seam Widescreen Spotlight Stage + Keyboard & Crossfade Switcher
  function drawSpotlight() {
    const proj = PROJECTS[activeSpotlightIdx] || PROJECTS[0];
    const p = proj[lang];
    const vis = SPOTLIGHT_VISUALS[proj.slug] || { webp: proj.heroImg, jpg: proj.heroFallback };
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
          <p class="spotlight-hook">${p.hook}</p>
        </div>

        <figure class="spotlight-visual">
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

  // Editorial Directory with Smooth Floating Hover Preview
  const dirMount = document.getElementById("directory-mount");
  dirMount.innerHTML = `
    <div class="editorial-index__head" data-reveal>
      <p class="origin-index-mark">${lang === "ko" ? "전체 라인업 색인 (01 — 06)" : "Complete Lineup Index (01 — 06)"}</p>
      <span style="font-size:0.84rem; color:var(--muted);">
        ${lang === "ko" ? "각 항목을 눌러 인터랙티브 체험과 설계 노트를 확인하세요" : "Select any release for live interactive instrumentation & dossier"}
      </span>
    </div>
    <div class="directory-shell">
      ${PROJECTS.map((proj, idx) => {
        const p = proj[lang];
        const href = withStateHref(`./products/${proj.slug}.html`, lang);
        return `
          <a class="index-row" href="${href}" data-dir-idx="${idx}" data-reveal data-reveal-order="${idx % 4}">
            <span class="index-row__num">(${proj.order})</span>
            <strong class="index-row__name">${p.name}</strong>
            <span class="index-row__desc">${p.domain}</span>
            <span class="index-row__status">${lang === "ko" ? "살펴보기" : "Explore"}</span>
          </a>
        `;
      }).join("")}
    </div>
  `;

  // Floating studio thumbnail preview on hover (desktop fine pointer only)
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (finePointer && !reduced) {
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

  // Scene 04: Swiss Architectural Split (Left: Divisions / Right: Vermilion DESIGN Agent + Obsidian Values)
  function drawSwissSplit() {
    const div = s.divisions;
    const current = div.items[activeDivisionIdx];
    const left = document.getElementById("swiss-left");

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
    <div class="swiss-vermilion-block" data-reveal>
      <svg class="swiss-vermilion-emblem" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <polygon points="60,8 97,23 112,60 97,97 60,112 23,97 8,60 23,23" stroke="#faf8f4" stroke-width="1"/>
        <polygon points="60,24 85,35 96,60 85,85 60,96 35,85 24,60 35,35" stroke="#faf8f4" stroke-width="0.9" stroke-dasharray="3 3"/>
        <polygon points="60,16 90,34 102,60 82,88 60,94 32,80 18,60 40,30" fill="#faf8f4" fill-opacity="0.22" stroke="#faf8f4" stroke-width="1.4"/>
        <line x1="60" y1="8" x2="60" y2="112" stroke="#faf8f4" stroke-width="0.6" stroke-opacity="0.5"/>
        <line x1="8" y1="60" x2="112" y2="60" stroke="#faf8f4" stroke-width="0.6" stroke-opacity="0.5"/>
      </svg>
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
        ${lang === "ko" ? "MardyBum의 다섯 가지 기준" : "Five Studio Principles"}
      </p>
      <ul style="display:grid; gap:0.68rem; font-size:0.9rem; color:#e6e1d6;">
        ${s.philosophy.values.map((v) => `<li><span style="color:var(--vermilion); font-family:var(--font-mono); font-size:0.78rem; margin-right:0.6rem;">${v.idx}</span> ${v.title}</li>`).join("")}
      </ul>
    </div>
  `;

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
