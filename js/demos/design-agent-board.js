// Instrument 06 · DESIGN Agent — Live 8-Axis Octagon Tolerance Band, Bimodal vs Mean, Pairwise ML & design-critic Audit
// Directly mirrors the mathematical mechanics of DESIGN/src/agent/personalizer.ts & service.ts in the browser.

const AXES = [
  { id: "whitespaceOpenness", ko: "여백 개방감", en: "Whitespace" },
  { id: "luminanceTone", ko: "명도 톤", en: "Luminance" },
  { id: "chromaEnergy", ko: "채도 에너지", en: "Chroma" },
  { id: "contrastSalience", ko: "명암 대비", en: "Contrast" },
  { id: "gridOrderliness", ko: "정렬 질서도", en: "Grid Order" },
  { id: "typeScaleContrast", ko: "타이포 대비", en: "Type Scale" },
  { id: "geometricCurvature", ko: "조형 곡률", en: "Curvature" },
  { id: "surfaceGrain", ko: "표면 질감", en: "Grain" }
];

const PRESETS = {
  editorial: {
    ko: "01 다크 에디토리얼",
    en: "01 Dark Editorial",
    descKo: "깊은 저명도 바탕 · 넓은 여백 · 절제된 무채색과 초대형 타이포 대비로 수렴한 취향 슬롯.",
    descEn: "Low luminance ground, open whitespace, muted chroma, and oversized headline scale contrast.",
    samples: {
      whitespaceOpenness: [76, 82, 79],
      luminanceTone: [12, 16, 14],
      chromaEnergy: [14, 18, 15],
      contrastSalience: [82, 86, 84],
      gridOrderliness: [74, 80, 77],
      typeScaleContrast: [84, 90, 86],
      geometricCurvature: [16, 22, 18],
      surfaceGrain: [38, 44, 41]
    }
  },
  bimodal: {
    ko: "02 양극단 선호 (Bimodal)",
    en: "02 Bimodal Extremes",
    descKo: "무채색(8~12)과 원색(84~90), 깊은 암부(10~15)와 밝은 지면(86~92)을 둘 다 선호하는 양봉 분포 — 단순 평균(50)은 오히려 싫어하는 구간입니다.",
    descEn: "Loves both monochrome (8–12) and bold color (84–90), dark obsidian and daylight paper — bimodal band detection keeps both clusters without collapsing into a disliked 50% average.",
    samples: {
      whitespaceOpenness: [72, 78, 75],
      luminanceTone: [11, 15, 88, 92],
      chromaEnergy: [8, 12, 84, 90],
      contrastSalience: [84, 90, 86],
      gridOrderliness: [78, 84, 81],
      typeScaleContrast: [78, 84, 80],
      geometricCurvature: [14, 18, 16],
      surfaceGrain: [26, 32, 29]
    }
  },
  technical: {
    ko: "03 고밀도 테크니컬 시트",
    en: "03 Dense Technical Sheet",
    descKo: "엄격한 직교 기준선 · 낮은 여백 · 선명한 명암과 매끈한 디지털 표면을 고정한 정보형 슬롯.",
    descEn: "Strict snapline alignment, compact density, sharp rectilinear geometry, and crisp flat surfaces.",
    samples: {
      whitespaceOpenness: [34, 40, 37],
      luminanceTone: [84, 88, 86],
      chromaEnergy: [22, 28, 25],
      contrastSalience: [78, 82, 80],
      gridOrderliness: [90, 95, 92],
      typeScaleContrast: [48, 54, 51],
      geometricCurvature: [8, 12, 10],
      surfaceGrain: [8, 14, 10]
    }
  }
};

function clamp(v, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, v));
}

// Mirrors personalizer.ts computeToleranceBands (1D Bimodal Gap Detector)
function computeBands(values) {
  const sorted = [...values].sort((a, b) => a - b);
  let maxGap = 0;
  let splitIdx = -1;
  for (let i = 0; i < sorted.length - 1; i++) {
    const gap = sorted[i + 1] - sorted[i];
    if (gap > maxGap) {
      maxGap = gap;
      splitIdx = i;
    }
  }
  const totalSpan = sorted[sorted.length - 1] - sorted[0];
  if (sorted.length >= 2 && maxGap >= 36 && maxGap >= totalSpan * 0.58) {
    const left = sorted.slice(0, splitIdx + 1);
    const right = sorted.slice(splitIdx + 1);
    const mk = (arr) => ({
      min: clamp(Math.min(...arr) - 5),
      max: clamp(Math.max(...arr) + 5),
      mean: arr.reduce((s, v) => s + v, 0) / arr.length
    });
    const b1 = mk(left);
    const b2 = mk(right);
    return { bands: [b1, b2], isBimodal: true, naiveMean: sorted.reduce((s, v) => s + v, 0) / sorted.length };
  }
  const mean = sorted.reduce((s, v) => s + v, 0) / sorted.length;
  return {
    bands: [{ min: clamp(sorted[0] - 5), max: clamp(sorted[sorted.length - 1] + 5), mean }],
    isBimodal: false,
    naiveMean: mean
  };
}

function buildStateFromPreset(presetKey) {
  const preset = PRESETS[presetKey];
  const bandsByAxis = {};
  const vec = {};
  AXES.forEach((ax) => {
    const res = computeBands(preset.samples[ax.id]);
    bandsByAxis[ax.id] = res;
    vec[ax.id] = Math.round(res.bands[0].mean);
  });
  return { bandsByAxis, vec };
}

function evaluateFitness(vec, bandsByAxis, negatives, useBimodal) {
  let penalty = 0;
  AXES.forEach((ax) => {
    const info = bandsByAxis[ax.id];
    const activeBands = useBimodal ? info.bands : [{ min: clamp(info.naiveMean - 14), max: clamp(info.naiveMean + 14), mean: info.naiveMean }];
    const dist = Math.min(...activeBands.map((b) => (vec[ax.id] < b.min ? b.min - vec[ax.id] : vec[ax.id] > b.max ? vec[ax.id] - b.max : 0)));
    const nearestMean = activeBands.reduce((best, b) => (Math.abs(vec[ax.id] - b.mean) < Math.abs(vec[ax.id] - best) ? b.mean : best), activeBands[0].mean);
    penalty += 0.8 * ((dist / 15) ** 2 + 0.14 * ((vec[ax.id] - nearestMean) / 25) ** 2);
  });
  negatives.forEach((neg) => {
    const keys = Object.keys(neg);
    const d = Math.sqrt(keys.reduce((s, k) => s + (vec[k] - neg[k]) ** 2, 0) / Math.max(1, keys.length));
    if (d < 16) penalty += ((16 - d) / 16) * 4.2;
  });
  return Number((100 * Math.exp(-0.32 * Math.max(0, penalty))).toFixed(1));
}

function octPoint(cx, cy, r, idx) {
  const a = (-Math.PI / 2) + (idx * Math.PI * 2) / 8;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

export function mountDesignAgentInstrument(mountEl, lang) {
  let presetKey = "bimodal";
  let useBimodal = true;
  let injectCliche = false;
  let comparisons = 0;
  let lastChoice = null;
  let negatives = [];
  let { bandsByAxis, vec } = buildStateFromPreset(presetKey);

  function loadPreset(key) {
    presetKey = key;
    comparisons = 0;
    lastChoice = null;
    negatives = [];
    const built = buildStateFromPreset(key);
    bandsByAxis = built.bandsByAxis;
    vec = built.vec;
  }

  function getCandidates() {
    const candA = { ...vec };
    const candB = { ...vec };
    if (presetKey === "bimodal") {
      candA.luminanceTone = 13;
      candA.chromaEnergy = 10;
      candA.whitespaceOpenness = 78;
      candB.luminanceTone = 90;
      candB.chromaEnergy = 86;
      candB.whitespaceOpenness = 72;
    } else {
      candA.whitespaceOpenness = clamp(vec.whitespaceOpenness + 8);
      candA.typeScaleContrast = clamp(vec.typeScaleContrast + 6);
      candA.chromaEnergy = clamp(vec.chromaEnergy - 6);
      candB.whitespaceOpenness = clamp(vec.whitespaceOpenness - 12);
      candB.typeScaleContrast = clamp(vec.typeScaleContrast - 10);
      candB.chromaEnergy = clamp(vec.chromaEnergy + 14);
    }
    return { candA, candB };
  }

  function renderRadarSvg() {
    const cx = 170;
    const cy = 152;
    const maxR = 106;

    const rings = [25, 50, 75, 100].map((pct) => {
      const pts = AXES.map((_, i) => octPoint(cx, cy, (pct / 100) * maxR, i).map((n) => n.toFixed(1)).join(",")).join(" ");
      return `<polygon points="${pts}" fill="none" stroke="rgba(244,241,234,${pct === 100 ? 0.22 : 0.08})" stroke-width="1"/>`;
    }).join("");

    const spokes = AXES.map((ax, i) => {
      const [x2, y2] = octPoint(cx, cy, maxR, i);
      const [lx, ly] = octPoint(cx, cy, maxR + 24, i);
      const anchor = Math.abs(lx - cx) < 10 ? "middle" : lx > cx ? "start" : "end";
      const label = lang === "ko" ? ax.ko : ax.en;
      return `
        <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(244,241,234,0.1)" stroke-width="1"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="${anchor}" fill="#b8b3a8" font-size="9.5" font-family="var(--font-sans)">${label}</text>
      `;
    }).join("");

    // Primary tolerance band polygon (outer max / inner min)
    const bandOuterPts = AXES.map((ax, i) => {
      const info = bandsByAxis[ax.id];
      const v = useBimodal ? info.bands[0].max : clamp(info.naiveMean + 14);
      return octPoint(cx, cy, (v / 100) * maxR, i).map((n) => n.toFixed(1)).join(",");
    }).join(" ");

    const bandSecondaryPts = useBimodal
      ? AXES.map((ax, i) => {
          const info = bandsByAxis[ax.id];
          const b = info.bands[1] || info.bands[0];
          return octPoint(cx, cy, (b.mean / 100) * maxR, i).map((n) => n.toFixed(1)).join(",");
        }).join(" ")
      : "";

    const currentPts = AXES.map((ax, i) => octPoint(cx, cy, (vec[ax.id] / 100) * maxR, i).map((n) => n.toFixed(1)).join(",")).join(" ");

    const vertexDots = AXES.map((ax, i) => {
      const [x, y] = octPoint(cx, cy, (vec[ax.id] / 100) * maxR, i);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#f5f5f7" stroke="#c82342" stroke-width="1.5"/>`;
    }).join("");

    // Negative boundary repulsion markers
    const negDots = negatives.slice(-3).map((neg) => {
      const [x, y] = octPoint(cx, cy, ((neg.chromaEnergy ?? 50) / 100) * maxR, 2);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="rgba(200,35,66,0.22)" stroke="#c82342" stroke-dasharray="2 2"/>`;
    }).join("");

    return `
      <svg viewBox="0 0 340 304" style="width:100%; height:auto;" role="img" aria-label="8-axis personal taste octagon radar">
        ${rings}
        ${spokes}
        <polygon points="${bandOuterPts}" fill="rgba(242,242,244,0.08)" stroke="rgba(242,242,244,0.38)" stroke-dasharray="4 3" stroke-width="1.2"/>
        ${useBimodal && presetKey === "bimodal" ? `<polygon points="${bandSecondaryPts}" fill="rgba(200,35,66,0.14)" stroke="#c82342" stroke-dasharray="3 3" stroke-width="1.2"/>` : ""}
        <polygon points="${currentPts}" fill="rgba(200,35,66,0.26)" stroke="#f5f5f7" stroke-width="1.8"/>
        ${negDots}
        ${vertexDots}
      </svg>
    `;
  }

  function renderMiniPreview() {
    const lum = vec.luminanceTone;
    const isLight = lum >= 54;
    const bgL = Math.round(6 + (lum / 100) * 88);
    const bgHex = isLight ? `hsl(220, 10%, ${Math.max(88, bgL)}%)` : `hsl(225, 14%, ${Math.min(16, bgL)}%)`;
    const fgHex = isLight ? "#0b0c0f" : "#f2f2f4";
    const mutedHex = isLight ? "#555863" : "#9396a1";
    const accentSat = Math.round(18 + (vec.chromaEnergy / 100) * 68);
    const accentHex = `hsl(348, ${accentSat}%, ${isLight ? 30 : 48}%)`;
    const pad = (0.85 + (vec.whitespaceOpenness / 100) * 1.45).toFixed(2);
    const titleSize = (1.05 + (vec.typeScaleContrast / 100) * 1.15).toFixed(2);
    const radius = Math.round((vec.geometricCurvature / 100) * 18);
    const align = vec.gridOrderliness >= 70 ? "left" : vec.gridOrderliness <= 35 ? "right" : "center";
    const grainOpacity = ((vec.surfaceGrain / 100) * 0.09).toFixed(3);

    const criticIssues = [];
    if (injectCliche) {
      criticIssues.push(
        { err: true, rule: "no-left-accent-bar", ko: "박스 좌측 세로 강조선(border-left) 감지 → 제목 위계·여백으로 대체 필요", en: "Left vertical accent bar detected → replace with typographic scale & spacing" },
        { err: true, rule: "no-filler-english-slogan", ko: "무의미한 영문 장식 슬로건('Beyond the ordinary') 감지", en: "Filler English slogan ('Beyond the ordinary') detected" },
        { err: true, rule: "avoid-mechanical-three-cards", ko: "기계적 3단 둥근 카드 나열 감지 → 비대칭 구획 권장", en: "Mechanical 3-column rounded cards detected → break into hierarchy" }
      );
    } else {
      criticIssues.push({
        err: false,
        rule: "critique-passed",
        ko: `상투적 패턴 0건 · 허용 밴드 적합도 S(x)=${evaluateFitness(vec, bandsByAxis, negatives, useBimodal)}점 · 1순위 시선(Scanpath): 디스플레이 헤드라인`,
        en: `0 anti-cliché violations · Fitness S(x)=${evaluateFitness(vec, bandsByAxis, negatives, useBimodal)} · Primary Scanpath: Display Headline`
      });
    }

    const bodyHtml = injectCliche
      ? `
        <div style="border-left: 4px solid ${accentHex}; padding-left: 0.75rem; text-align:left;">
          <p style="font-size:0.7rem; opacity:0.7; font-family:var(--font-mono);">BEYOND THE ORDINARY</p>
          <p style="font-size:1.1rem; font-weight:700; margin-top:0.2rem;">${lang === "ko" ? "상투적인 3단 카드 템플릿" : "Generic Three-Card Template"}</p>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:0.5rem;">
          ${["Feature 01", "Feature 02", "Feature 03"].map((f) => `
            <div style="border:1px solid ${mutedHex}; border-radius:14px; padding:0.6rem; font-size:0.72rem; opacity:0.82;">${f}</div>
          `).join("")}
        </div>
      `
      : `
        <div style="text-align:${align};">
          <div style="width:2.4rem; height:2px; background:${accentHex}; ${align === "center" ? "margin-inline:auto;" : align === "right" ? "margin-left:auto;" : ""}"></div>
          <h4 style="margin-top:0.65rem; font-family:var(--font-sans); font-size:${titleSize}rem; line-height:1.12; letter-spacing:-0.035em; font-weight:780;">
            ${lang === "ko" ? "말로 못 다 한 취향의 좌표" : "Coordinates of Unspoken Taste"}
          </h4>
          <p style="margin-top:0.55rem; font-size:0.8rem; color:${mutedHex}; line-height:1.58; max-width:36ch; ${align === "center" ? "margin-inline:auto;" : align === "right" ? "margin-left:auto;" : ""}">
            ${lang === "ko"
              ? `여백 ${vec.whitespaceOpenness}% · 명도 ${vec.luminanceTone} · 채도 ${vec.chromaEnergy} · 곡률 ${radius}px · 질감 ${vec.surfaceGrain}이 실시간 반영된 레이아웃 초안입니다.`
              : `Live layout reflecting ${vec.whitespaceOpenness}% whitespace, ${vec.luminanceTone} luminance, ${vec.chromaEnergy} chroma, ${radius}px radius, and ${vec.surfaceGrain} grain.`}
          </p>
          <div style="margin-top:0.85rem; display:inline-flex; align-items:center; gap:0.75rem; border:1px solid ${accentHex}; border-radius:${radius}px; padding:0.32rem 0.78rem; font-size:0.74rem; color:${fgHex};">
            <span>${lang === "ko" ? "잠긴 취향 토큰 적용" : "Locked Taste Tokens"}</span>
            <span style="width:6px; height:6px; border-radius:50%; background:${accentHex};"></span>
          </div>
        </div>
      `;

    return {
      previewHtml: `
        <div class="da-live-stage" style="background:${bgHex}; color:${fgHex}; padding:${pad}rem;">
          <div style="position:absolute; inset:0; pointer-events:none; opacity:${grainOpacity}; background-image:radial-gradient(${fgHex} 0.7px, transparent 0.7px); background-size:5px 5px;"></div>
          <div style="position:relative; z-index:1;">
            <div class="da-live-stage__meta">
              <span>${injectCliche ? "UNFILTERED AI DEFAULT" : `SLOT · ${PRESETS[presetKey].en.toUpperCase()}`}</span>
              <span>SCANPATH 1ST: ${injectCliche ? "CARD BOX" : "HEADLINE"}</span>
            </div>
            <div class="da-live-stage__body">${bodyHtml}</div>
          </div>
        </div>
      `,
      criticHtml: `
        <div class="da-critic-log">
          ${criticIssues.map((it) => `
            <div class="da-critic-item">
              <span class="da-critic-tag ${it.err ? "da-critic-tag--err" : "da-critic-tag--ok"}">${it.rule}</span>
              <span>${lang === "ko" ? it.ko : it.en}</span>
            </div>
          `).join("")}
        </div>
      `
    };
  }

  function renderUI() {
    const preset = PRESETS[presetKey];
    const { candA, candB } = getCandidates();
    const fitCurrent = evaluateFitness(vec, bandsByAxis, negatives, useBimodal);
    const fitA = evaluateFitness(candA, bandsByAxis, negatives, useBimodal);
    const fitB = evaluateFitness(candB, bandsByAxis, negatives, useBimodal);
    const bimodalCount = Object.values(bandsByAxis).filter((b) => b.isBimodal).length;
    const { previewHtml, criticHtml } = renderMiniPreview();

    mountEl.innerHTML = `
      <div class="instrument__bar">
        <span class="instrument__id">DESIGN Agent · Closed-Loop 8-Axis Style Board</span>
        <span class="instrument__status">Zero-Prior CV · Pairwise ML · design-critic</span>
      </div>
      <h2 class="instrument__title">${lang === "ko" ? "8각형 개인 취향 허용 밴드 & 실시간 감리 체험 보드" : "Live 8-Axis Tolerance Band, Pairwise ML & Critique Studio"}</h2>
      <p class="instrument__desc">${lang === "ko"
        ? "프리셋 슬롯을 전환하거나 아래 A/B 선택·8축 슬라이더를 직접 움직여 보세요. 양극단 선호를 평균(50)으로 뭉개지 않는 양봉(Bimodal) 분리와, 상투적 AI 패턴을 자동 적발하는 design-critic 감리를 브라우저에서 그대로 확인할 수 있습니다."
        : "Switch reference presets, choose A/B candidates, or drag the 8 live sliders to watch tolerance bands tighten, bimodal clusters stay separated, and design-critic audit anti-cliché rules in real time."}</p>

      <div class="instrument__controls">
        ${Object.entries(PRESETS).map(([k, pr]) => `
          <button type="button" class="inst-btn ${presetKey === k ? "is-active" : ""}" data-preset="${k}">${lang === "ko" ? pr.ko : pr.en}</button>
        `).join("")}
        <button type="button" class="inst-btn inst-btn--action" id="da-bimodal-btn" aria-pressed="${useBimodal}">
          ${useBimodal
            ? (lang === "ko" ? "분포 모델: 양봉(Bimodal) 보존 ON" : "Model: Bimodal Bands ON")
            : (lang === "ko" ? "분포 모델: 단순 평균화(중간 붕괴)" : "Model: Naive Mean Collapse")}
        </button>
        <button type="button" class="inst-btn inst-btn--action" id="da-cliche-btn" aria-pressed="${injectCliche}">
          ${injectCliche
            ? (lang === "ko" ? "감리 테스트: AI 상투성 해제" : "Critique Test: Restore Clean UI")
            : (lang === "ko" ? "감리 테스트: AI 상투성 삽입" : "Critique Test: Inject AI Cliché")}
        </button>
      </div>

      <div class="inst-readouts" style="margin-top:1.25rem;">
        <div>
          <div class="inst-readout__label">${lang === "ko" ? "개인화 적합도 S(x)" : "Taste Fitness S(x)"}</div>
          <div class="inst-readout__val ${fitCurrent < 60 ? "inst-readout__val--amber" : ""}">${fitCurrent} / 100</div>
          <div class="inst-readout__sub">${lang === "ko" ? "허용 밴드 거리 + 반발 경계 계산" : "Band distance + negative repulsion"}</div>
        </div>
        <div>
          <div class="inst-readout__label">${lang === "ko" ? "감지된 양봉(Bimodal) 축" : "Detected Bimodal Axes"}</div>
          <div class="inst-readout__val">${useBimodal ? `${bimodalCount} ${lang === "ko" ? "개" : "axes"}` : "0 (Collapsed)"}</div>
          <div class="inst-readout__sub">${lang === "ko" ? "간격 ≥36 시 2클러스터 분리" : "Split at gap ≥36"}</div>
        </div>
        <div>
          <div class="inst-readout__label">${lang === "ko" ? "쌍대 학습 · 네거티브 경계" : "Pairwise Updates / Negatives"}</div>
          <div class="inst-readout__val">${comparisons} / ${negatives.length}</div>
          <div class="inst-readout__sub">${lastChoice ? (lang === "ko" ? `최근 선택: ${lastChoice}안 반영됨` : `Last choice: Option ${lastChoice}`) : (lang === "ko" ? "아래 A/B를 선택해 학습" : "Choose A or B below")}</div>
        </div>
      </div>

      <div class="da-grid">
        <div>
          <div class="da-radar-stage">
            ${renderRadarSvg()}
            <div class="da-radar-legend">
              <span><i class="da-legend-dot" style="background:#faf8f4;"></i>${lang === "ko" ? "현재 조정 벡터" : "Active Vector"}</span>
              <span><i class="da-legend-dot" style="background:rgba(244,241,234,0.45);"></i>${lang === "ko" ? "1차 허용 밴드" : "Primary Band"}</span>
              ${useBimodal && presetKey === "bimodal" ? `<span><i class="da-legend-dot" style="background:#c82342;"></i>${lang === "ko" ? "2차 양봉 클러스터" : "Bimodal Cluster #2"}</span>` : ""}
            </div>
          </div>

          <div class="da-ab-grid">
            <div class="da-ab-pane ${lastChoice === "A" ? "is-chosen" : ""}">
              <div class="da-ab-head">
                <strong>${lang === "ko" ? "후보 A · 절제/고여백" : "Option A · Restrained"}</strong>
                <span class="da-ab-score">S(x) ${fitA}</span>
              </div>
              <p style="font-size:0.78rem; color:#a8a399;">
                ${lang === "ko" ? `명도 ${candA.luminanceTone} · 채도 ${candA.chromaEnergy} · 여백 ${candA.whitespaceOpenness}%` : `Lum ${candA.luminanceTone} · Chroma ${candA.chromaEnergy} · Space ${candA.whitespaceOpenness}%`}
              </p>
              <button type="button" class="inst-btn inst-btn--action" data-choose="A" style="width:100%;">
                ${lang === "ko" ? "A안 선택 (쌍대 학습 반영)" : "Prefer Option A (Learn)"}
              </button>
            </div>
            <div class="da-ab-pane ${lastChoice === "B" ? "is-chosen" : ""}">
              <div class="da-ab-head">
                <strong>${lang === "ko" ? "후보 B · 고명도/포인트" : "Option B · High-Key"}</strong>
                <span class="da-ab-score">S(x) ${fitB}</span>
              </div>
              <p style="font-size:0.78rem; color:#a8a399;">
                ${lang === "ko" ? `명도 ${candB.luminanceTone} · 채도 ${candB.chromaEnergy} · 여백 ${candB.whitespaceOpenness}%` : `Lum ${candB.luminanceTone} · Chroma ${candB.chromaEnergy} · Space ${candB.whitespaceOpenness}%`}
              </p>
              <button type="button" class="inst-btn inst-btn--action" data-choose="B" style="width:100%;">
                ${lang === "ko" ? "B안 선택 (쌍대 학습 반영)" : "Prefer Option B (Learn)"}
              </button>
            </div>
          </div>
        </div>

        <div>
          ${previewHtml}
          ${criticHtml}

          <div class="da-sliders">
            ${AXES.map((ax) => `
              <label class="da-slider-row">
                <span class="da-slider-label">
                  <span>${lang === "ko" ? ax.ko : ax.en}</span>
                  <span data-val-for="${ax.id}">${vec[ax.id]}</span>
                </span>
                <input type="range" class="inst-slider" min="0" max="100" value="${vec[ax.id]}" data-axis="${ax.id}">
              </label>
            `).join("")}
          </div>
        </div>
      </div>

      <p class="inst-note">${lang === "ko" ? preset.descKo : preset.descEn}</p>
    `;

    mountEl.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        loadPreset(btn.dataset.preset);
        renderUI();
      });
    });

    mountEl.querySelector("#da-bimodal-btn")?.addEventListener("click", () => {
      useBimodal = !useBimodal;
      renderUI();
    });

    mountEl.querySelector("#da-cliche-btn")?.addEventListener("click", () => {
      injectCliche = !injectCliche;
      renderUI();
    });

    mountEl.querySelectorAll("[data-choose]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pick = btn.dataset.choose;
        const chosen = pick === "A" ? candA : candB;
        const rejected = pick === "A" ? candB : candA;
        vec = { ...chosen };
        negatives.push({ luminanceTone: rejected.luminanceTone, chromaEnergy: rejected.chromaEnergy });
        // Tighten chosen band (intentional overfitting on explicit choice)
        ["luminanceTone", "chromaEnergy", "whitespaceOpenness"].forEach((axId) => {
          bandsByAxis[axId] = {
            bands: [{ min: clamp(chosen[axId] - 7), max: clamp(chosen[axId] + 7), mean: chosen[axId] }],
            isBimodal: false,
            naiveMean: chosen[axId]
          };
        });
        comparisons += 1;
        lastChoice = pick;
        renderUI();
      });
    });

    mountEl.querySelectorAll("[data-axis]").forEach((slider) => {
      slider.addEventListener("input", (e) => {
        const axId = slider.dataset.axis;
        vec[axId] = Number(e.target.value);
        renderUI();
      });
    });
  }

  renderUI();
}
