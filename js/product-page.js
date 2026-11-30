import { renderShell, withStateHref } from "./site-shell.js";
import { PROJECTS } from "./data/projects-content.js";
import { mountWeashionInstrument } from "./demos/weashion-bvh.js";
import { mountYugenInstrument } from "./demos/yugen-space.js";
import { mountRivalInstrument } from "./demos/rival-sandbox.js";
import { mountNullInstrument } from "./demos/null-pipeline.js";
import { mountStack112Instrument } from "./demos/stack112-rag.js";
import { mountDesignAgentInstrument } from "./demos/design-agent-board.js";
import { observeReveals, bindMagnetic } from "./motion.js";

const INSTRUMENT_MOUNTS = {
  "weashion": mountWeashionInstrument,
  "yugen": mountYugenInstrument,
  "rival": mountRivalInstrument,
  "project-null": mountNullInstrument,
  "stack112": mountStack112Instrument,
  "design-agent": mountDesignAgentInstrument
};

let cleanupFn = null;

export function bootProductPage(slug) {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const project = PROJECTS[idx];
  const nextProject = PROJECTS[(idx + 1) % PROJECTS.length];

  function draw(lang) {
    if (cleanupFn) {
      cleanupFn();
      cleanupFn = null;
    }

    const p = project[lang];
    const nextP = nextProject[lang];
    document.title = `MardyBum — ${p.name}`;

    const backText = lang === "ko" ? "← 스튜디오 홈으로" : "← Back to Studio";
    const storeText = lang === "ko" ? "App Store에서 보기" : "View on App Store";
    const npmText = lang === "ko" ? "npm 패키지 보기" : "View npm Package";
    const repoText = lang === "ko" ? "GitHub 저장소 보기" : "View GitHub Repository";

    document.getElementById("product-masthead").innerHTML = `
      <div class="product-masthead__top">
        <a href="${withStateHref("../index.html#works", lang)}" style="text-decoration:none;">${backText}</a>
        <span style="font-family:var(--font-mono); font-size:0.8rem;">(${project.order}) ${p.status}</span>
      </div>

      <div class="product-masthead__grid">
        <div>
          <p class="section-kicker" style="margin-bottom:0.45rem;">${p.domain}</p>
          <h1 class="product-masthead__title">${p.name}</h1>
        </div>
        <div>
          <p class="product-masthead__hook">${p.hook}</p>
          <div style="margin-top:1.25rem; display:flex; flex-wrap:wrap; gap:1rem 1.8rem;">
            ${project.appStoreUrl ? `<a class="text-action" href="${project.appStoreUrl}" target="_blank" rel="noopener" data-magnetic>${storeText}</a>` : ""}
            ${project.npmUrl ? `<a class="text-action" href="${project.npmUrl}" target="_blank" rel="noopener" data-magnetic>${npmText}</a>` : ""}
            ${project.repoUrl ? `<a class="text-action text-action--muted" href="${project.repoUrl}" target="_blank" rel="noopener">${repoText}</a>` : ""}
          </div>
        </div>
      </div>

      <figure class="product-hero-media" data-reveal>
        <picture>
          <source type="image/webp" srcset="../${project.heroImg}">
          <img src="../${project.heroFallback}" width="1440" height="900" alt="${p.name}">
        </picture>
        <figcaption class="product-hero-caption">
          <span>${p.heroCaptionLeft}</span>
          <span>${p.heroCaptionRight}</span>
        </figcaption>
      </figure>
    `;

    document.getElementById("product-specs").innerHTML = p.specs.map((sp, i) => `
      <div data-reveal data-reveal-order="${i}">
        <dt>${sp.dt}</dt>
        <dd>${sp.dd}<span class="source-tag">${sp.tag}</span></dd>
      </div>
    `).join("");

    // Mount bespoke interactive verification instrument
    const instMount = document.getElementById("product-instrument");
    const mounter = INSTRUMENT_MOUNTS[slug];
    if (mounter && instMount) {
      const maybeCleanup = mounter(instMount, lang);
      if (typeof maybeCleanup === "function") cleanupFn = maybeCleanup;
    }

    // Render 2-Layer Engineering Dossier (Plain Intuition + Full Technical Depth)
    const dossierKicker = lang === "ko" ? "설계 노트 · 작동 원리와 검증" : "Engineering Notes";
    const dossierTitle = lang === "ko"
      ? "누구나 이해할 수 있는 원리부터, <em>실측 데이터까지.</em>"
      : "From plain-language intuition to <em>reproducible proof.</em>";
    const dossierLead = lang === "ko"
      ? "각 장의 첫 문단은 비전공자도 직관적으로 이해할 수 있도록 풀어서 설명하며, 바로 아래에 실제 구현 구조와 검증 수치를 투명하게 병기했습니다."
      : "Every chapter opens with an everyday explanation of why the problem mattered and how it works, followed by exact architectural and benchmark evidence.";

    document.getElementById("product-dossier").innerHTML = `
      <header class="section-head" data-reveal>
        <p class="section-kicker">${dossierKicker}</p>
        <div>
          <h2 class="section-title">${dossierTitle}</h2>
          <p class="section-lead">${dossierLead}</p>
        </div>
      </header>

      <div class="dossier-list">
        ${p.steps.map((st, i) => `
          <article class="dossier-step" data-reveal data-reveal-order="${i % 3}">
            <div>
              <p class="dossier-step__meta">(${st.num})</p>
              <h3 class="dossier-step__title">${st.title}</h3>
            </div>
            <div class="dossier-step__body">
              <p class="plain-lead">${st.plain}</p>
              <p class="dossier-step__tech">${st.tech}</p>
              ${st.bullets ? `<ul class="dossier-bullets">${st.bullets.map((b) => `<li><span>${b}</span></li>`).join("")}</ul>` : ""}
              ${st.diagram ? `<pre class="arch-diagram">${st.diagram}</pre>` : ""}
              ${st.table ? `
                <div class="data-table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>${st.table.headers.map((h) => `<th>${h}</th>`).join("")}</tr>
                    </thead>
                    <tbody>
                      ${st.table.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              ` : ""}
            </div>
          </article>
        `).join("")}
      </div>

      <div style="margin-top: clamp(3rem, 6vw, 4.5rem); padding-top: 2rem; border-top: 2px solid var(--rule-strong); display:flex; justify-content:space-between; flex-wrap:wrap; gap:1rem 2rem; align-items:baseline;">
        <span style="font-family:var(--font-mono); font-size:0.8rem; color:var(--muted);">
          ${lang === "ko" ? "다음 프로덕트 이어서 보기" : "NEXT STUDIO RELEASE"}
        </span>
        <a class="text-action" data-magnetic style="font-size: clamp(1.35rem, 2.4vw, 2rem); font-weight:800;" href="${withStateHref(`./${nextProject.slug}.html`, lang)}">
          ${nextProject.order} · ${nextP.name} →
        </a>
      </div>
    `;

    observeReveals(document);
    bindMagnetic(document);
  }

  const shell = renderShell({
    activePage: slug === "design-agent" ? "design-agent" : "product",
    basePath: "..",
    stageHeader: false,
    onLangChange: (lang) => draw(lang)
  });

  draw(shell.getLang());
}
