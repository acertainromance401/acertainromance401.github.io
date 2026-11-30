// Instrument 03 · Project: NULL — Live 7-Pass Metal ASCII Shader Simulator & 1MB Call-Stack Inspector

const GLYPHS = " .,:;i1tfLCG08@#";

export function mountNullInstrument(mountEl, lang) {
  let passMode = 7; // 1 = Shadow, 3 = Lit 3D, 5 = Bloom, 7 = Full ASCII Post
  let stackOptimized = true;
  let rafId = 0;

  mountEl.innerHTML = `
    <div class="instrument__bar">
      <span class="instrument__id">Project: NULL · Metal 7-Pass Stage</span>
      <span class="instrument__status">35 GPU Shaders · ARM64 Binary Verified</span>
    </div>
    <h2 class="instrument__title">${lang === "ko" ? "7단계 빛→문자(ASCII) 변환 공정 & 1MB 콜스택 다이어트 계측기" : "Live 7-Pass Luminance-to-ASCII Pipeline & 1MB Stack Inspector"}</h2>
    <p class="instrument__desc">${lang === "ko"
      ? "렌더 패스를 전환하며 그림자·입체 조명·칼날 번짐(Bloom)이 어떻게 실시간 ASCII 문자로 직조되는지 확인하고, 우측에서 타격 순간 크래시를 잡은 메인 스레드 스택 절감 결과를 비교해 보세요."
      : "Step through the GPU render passes to see how 3D lighting and blade bloom weave into live ASCII characters, and inspect the ARM64 stack-frame diet that eliminated hit-frame crashes."}</p>

    <div class="instrument__controls">
      <button type="button" class="inst-btn" data-pass="1">${lang === "ko" ? "Pass 1 · 그림자 깊이" : "Pass 1 · Shadow Depth"}</button>
      <button type="button" class="inst-btn" data-pass="3">${lang === "ko" ? "Pass 3 · 3D 입체 조명" : "Pass 3 · 3D Lit Mesh"}</button>
      <button type="button" class="inst-btn" data-pass="5">${lang === "ko" ? "Pass 5 · 칼날 빛 번짐(Bloom)" : "Pass 5 · Blade Bloom"}</button>
      <button type="button" class="inst-btn is-active" data-pass="7">${lang === "ko" ? "Pass 7 · 최종 실시간 ASCII" : "Pass 7 · Final ASCII Post"}</button>
      <button type="button" class="inst-btn inst-btn--action" id="n-stack-toggle">
        ${lang === "ko" ? "콜스택 비교: 최적화 후 (316.5KB)" : "Stack Mode: Optimized (316.5KB)"}
      </button>
    </div>

    <div class="instrument__grid">
      <div class="inst-canvas-stage">
        <canvas id="n-ascii-canvas" width="520" height="320"></canvas>
      </div>
      <div id="n-stack-panel"></div>
    </div>
  `;

  function drawStackPanel() {
    const stackKB = stackOptimized ? 316.5 : 1052.7;
    const headroom = stackOptimized ? "+707.5 KB (안전)" : "-28.7 KB (1MB 한도 초과 크래시!)";
    const headroomEn = stackOptimized ? "+707.5 KB Safe Margin" : "-28.7 KB OVERFLOW CRASH";
    const structB = stackOptimized ? "1,380 Bytes (Boxed)" : "6,892 Bytes (Raw Value Copy)";
    const copies = stackOptimized ? "618 ops" : "5,481 ops";
    const pct = Math.min(100, Math.round((stackKB / 1100) * 100));

    mountEl.querySelector("#n-stack-panel").innerHTML = `
      <div class="inst-readouts">
        <div>
          <div class="inst-readout__label">${lang === "ko" ? "타격 순간 콜스택 사용량" : "Hit-Frame Peak Stack"}</div>
          <div class="inst-readout__val ${stackOptimized ? "inst-readout__val--cyan" : "inst-readout__val--amber"}">~${stackKB} KB</div>
          <div class="inst-readout__sub">${lang === "ko" ? "아이폰 메인 스레드 한도: 1,024 KB" : "iOS Main Thread Limit: 1,024 KB"}</div>
        </div>
        <div>
          <div class="inst-readout__label">${lang === "ko" ? "남은 안전 여유 공간" : "Stack Headroom"}</div>
          <div class="inst-readout__val" style="font-size:1rem;">${lang === "ko" ? headroom : headroomEn}</div>
          <div class="inst-readout__sub">[xcrun objdump -d]</div>
        </div>
      </div>

      <div class="inst-meter-list">
        <div>
          <div class="inst-meter__head">
            <span>${lang === "ko" ? "1,024 KB 메인 스레드 한도 대비 점유율" : "Usage vs 1,024 KB Thread Ceiling"}</span>
            <span>${stackKB} / 1024 KB</span>
          </div>
          <div class="inst-meter__track">
            <div class="inst-meter__fill ${stackOptimized ? "" : "inst-meter__fill--warn"}" style="width:${pct}%"></div>
          </div>
        </div>
        <div>
          <div class="inst-meter__head"><span>Playfield Struct Size</span><span>${structB}</span></div>
          <div class="inst-meter__track"><div class="inst-meter__fill inst-meter__fill--amber" style="width:${stackOptimized ? 20 : 100}%"></div></div>
        </div>
        <div>
          <div class="inst-meter__head"><span>${lang === "ko" ? "암묵적 값 복사 명령어 수" : "Implicit Copy Instructions"}</span><span>${copies}</span></div>
          <div class="inst-meter__track"><div class="inst-meter__fill" style="width:${stackOptimized ? 12 : 100}%"></div></div>
        </div>
      </div>
    `;
  }
  drawStackPanel();

  const canvas = mountEl.querySelector("#n-ascii-canvas");
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderFrame(t) {
    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = "#07090b";
    ctx.fillRect(0, 0, W, H);

    const cellW = 8;
    const cellH = 12;
    const cols = Math.floor(W / cellW);
    const rows = Math.floor(H / cellH);
    const slashAngle = Math.sin(t * 1.7) * 0.9;

    ctx.font = "11px ui-monospace, Menlo, monospace";
    ctx.textBaseline = "top";

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const nx = (c / cols) * 2 - 1;
        const ny = (r / rows) * 2 - 1;

        // Procedural hooded Wanderer silhouette + sweeping scythe arc + arena perspective grid
        const headD = Math.hypot(nx + 0.08, ny + 0.36);
        const cloakD = Math.hypot((nx + 0.08) * 0.85, (ny - 0.12) * 0.62);
        const bodyLum = headD < 0.22 ? (0.55 - headD * 1.4) : (cloakD < 0.46 ? (0.48 - cloakD * 0.85) : 0);

        // Sweeping blade arc
        const arcR = Math.hypot(nx - 0.1, ny + 0.06);
        const ang = Math.atan2(ny + 0.06, nx - 0.1);
        const bladeBand = Math.abs(arcR - 0.62) < 0.075 && Math.abs(ang - slashAngle) < 0.85
          ? Math.max(0, 1 - Math.abs(ang - slashAngle) * 1.1)
          : 0;

        // Arena floor grid
        const floorLum = ny > 0.35 && ((c % 7 === 0) || (r % 4 === 0)) ? 0.14 : 0;

        let lum = Math.min(1, bodyLum + bladeBand * 0.95 + floorLum);
        if (lum < 0.05) continue;

        const px = c * cellW;
        const py = r * cellH;

        if (passMode === 1) {
          // Shadow Depth grayscale buffer
          const g = Math.round(lum * 165);
          ctx.fillStyle = `rgb(${g},${g + 10},${g + 18})`;
          ctx.fillRect(px, py, cellW - 1, cellH - 1);
        } else if (passMode === 3) {
          // 3D Lit Mesh before ASCII
          ctx.fillStyle = bladeBand > 0.2 ? "#d8c38e" : `rgba(182, 196, 210, ${lum})`;
          ctx.fillRect(px, py, cellW, cellH);
        } else if (passMode === 5) {
          // Dual-Threshold Bloom isolation
          const b = bladeBand * 1.2;
          if (b > 0.05) {
            ctx.fillStyle = `rgba(245, 198, 105, ${Math.min(1, b)})`;
            ctx.fillRect(px - 2, py - 2, cellW + 4, cellH + 4);
          }
        } else {
          // Pass 7: Crisp ASCII Glyph Luminance Post
          const gIdx = Math.min(GLYPHS.length - 1, Math.floor(lum * (GLYPHS.length - 1)));
          const ch = GLYPHS[gIdx];
          // Glowing eyes under hood
          const isEye = Math.abs(ny + 0.36) < 0.045 && (Math.abs(nx + 0.13) < 0.03 || Math.abs(nx + 0.03) < 0.03);
          ctx.fillStyle = isEye ? "#ffffff" : (bladeBand > 0.25 ? "#f2c97d" : `rgba(198, 214, 200, ${0.42 + lum * 0.58})`);
          ctx.fillText(isEye ? "@" : ch, px, py);
        }
      }
    }
  }

  const start = performance.now();
  if (reduced) {
    renderFrame(0.6);
  } else {
    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      renderFrame((now - start) * 0.001);
    };
    rafId = requestAnimationFrame(loop);
  }

  mountEl.querySelectorAll("[data-pass]").forEach((btn) => {
    btn.addEventListener("click", () => {
      passMode = Number(btn.dataset.pass);
      mountEl.querySelectorAll("[data-pass]").forEach((b) => {
        b.classList.toggle("is-active", Number(b.dataset.pass) === passMode);
      });
      if (reduced) renderFrame(0.6);
    });
  });

  const stackBtn = mountEl.querySelector("#n-stack-toggle");
  stackBtn.addEventListener("click", () => {
    stackOptimized = !stackOptimized;
    stackBtn.textContent = stackOptimized
      ? (lang === "ko" ? "콜스택 비교: 최적화 후 (316.5KB)" : "Stack Mode: Optimized (316.5KB)")
      : (lang === "ko" ? "콜스택 비교: 최적화 전 (1,052.7KB 크래시)" : "Stack Mode: Pre-Fix (1,052.7KB Crash)");
    drawStackPanel();
  });

  return () => cancelAnimationFrame(rafId);
}
