import { renderShell, withStateHref } from "./site-shell.js";
import { STUDIO_CONTENT } from "./data/studio-content.js";
import { PROJECTS } from "./data/projects-content.js";
import { observeReveals, bindMagnetic } from "./motion.js";

const params = new URLSearchParams(window.location.search);
let currentTrack = params.get("track");
if (!["all", "ai", "ios", "game"].includes(currentTrack)) {
  currentTrack = "all";
}

function renderDivisionsPage(lang) {
  const s = STUDIO_CONTENT[lang];
  const allMeta = lang === "ko"
    ? {
        tag: "ALL STUDIO DIVISIONS · 통합 큐레이션",
        name: "All Divisions",
        headline: "세 개의 기술 트랙이 하나의 스튜디오 철학 아래 연결된 전체 라인업",
        summary: "직무나 관심 분야에 맞춰 아래 트랙 탭을 선택하면, 해당 디비전의 핵심 제품과 검증 수치, 전용 기술 백서(PDF)가 즉시 재정렬됩니다.",
        pdf: "pdf/Im_Jaehyun_Portfolio_Full.pdf",
        pdfLabel: "통합 기술 백서 다운로드 (18p PDF)"
      }
    : {
        tag: "ALL STUDIO DIVISIONS · UNIFIED VIEW",
        name: "All Divisions",
        headline: "Every shipped product and engine across all three specialized tracks",
        summary: "Select any track lens below to re-order products, highlight relevant quantitative proofs, and download the matching edition of our technical dossier.",
        pdf: "pdf/Im_Jaehyun_Portfolio_Full.pdf",
        pdfLabel: "Download Complete Studio Dossier (18p PDF)"
      };

  const trackObj = currentTrack === "all"
    ? allMeta
    : s.divisions.items.find((d) => d.id === currentTrack) || allMeta;

  const tabs = [
    { id: "all", label: lang === "ko" ? "전체 트랙 (All)" : "All Tracks" },
    { id: "ai", label: "Applied AI & Data" },
    { id: "ios", label: "Native iOS Products" },
    { id: "game", label: "Graphics & Game" }
  ];

  const headerEl = document.getElementById("divisions-header");
  headerEl.innerHTML = `
    <div class="product-masthead__top">
      <span>${trackObj.tag}</span>
      <a href="./${trackObj.pdf}" target="_blank" rel="noopener">${trackObj.pdfLabel}</a>
    </div>
    <div class="product-masthead__grid">
      <h1 class="product-masthead__title" lang="en">${trackObj.name}</h1>
      <p class="product-masthead__hook">${trackObj.headline}</p>
    </div>
    <p style="margin-top: 1.15rem; max-width: 64ch; color: var(--muted);">${trackObj.summary}</p>
    <div style="margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 0.6rem 1.5rem; padding-top: 1.1rem; border-top: 1px solid var(--rule);">
      ${tabs.map((tab) => `
        <button type="button" class="ctrl-btn" data-track="${tab.id}" style="font-size: 0.92rem; opacity: ${tab.id === currentTrack ? 1 : 0.62};">
          ${tab.id === currentTrack ? `<strong>${tab.label}</strong>` : tab.label}
        </button>
      `).join("")}
    </div>
  `;

  headerEl.querySelectorAll("[data-track]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTrack = btn.dataset.track;
      const u = new URL(window.location.href);
      u.searchParams.set("track", currentTrack);
      window.history.replaceState({}, "", u);
      renderDivisionsPage(lang);
    });
  });

  // Filter / prioritize projects
  const matching = currentTrack === "all"
    ? PROJECTS
    : [
        ...PROJECTS.filter((p) => p.tracks.includes(currentTrack)),
        ...PROJECTS.filter((p) => !p.tracks.includes(currentTrack))
      ];

  const exploreWord = lang === "ko" ? "제품 상세 & 인터랙티브 계측기 열기" : "Open Story & Live Instrument";
  const otherBadge = lang === "ko" ? "(타 디비전 연계 제품)" : "(Cross-Division Release)";

  document.getElementById("divisions-lineup").innerHTML = `
    <div class="lineup-list">
      ${matching.map((proj, i) => {
        const p = proj[lang];
        const isPrimary = currentTrack === "all" || proj.tracks.includes(currentTrack);
        const href = withStateHref(`./products/${proj.slug}.html`, lang);
        return `
          <article class="lineup-row" style="opacity: ${isPrimary ? 1 : 0.72};">
            <div class="lineup-meta">
              <div class="lineup-num-window" aria-hidden="true">
                <span class="lineup-big-num">0${i + 1}</span>
              </div>
              <h2 class="lineup-meta__name">${p.name}</h2>
              <p class="lineup-meta__domain">${p.domain} ${!isPrimary ? otherBadge : ""}</p>
              <p class="lineup-meta__status">${p.status}</p>
            </div>
            <figure class="lineup-visual">
              <a href="${href}">
                <picture>
                  <source type="image/webp" srcset="./${proj.heroImg}">
                  <img src="./${proj.heroFallback}" width="1440" height="900" loading="lazy" alt="${p.name}">
                </picture>
              </a>
            </figure>
            <div class="lineup-story">
              <p class="lineup-story__lens">${p.lens}</p>
              <p class="lineup-story__hook">${p.hook}</p>
              <ul class="lineup-metrics">
                ${p.metrics.map((m) => `<li>· ${m}</li>`).join("")}
              </ul>
              <div class="lineup-links">
                <a class="text-action" href="${href}">${exploreWord}</a>
              </div>
            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;
  observeReveals(document);
  bindMagnetic(document);
}

const shell = renderShell({
  activePage: "divisions",
  basePath: ".",
  stageHeader: false,
  onLangChange: (lang) => renderDivisionsPage(lang)
});

renderDivisionsPage(shell.getLang());
