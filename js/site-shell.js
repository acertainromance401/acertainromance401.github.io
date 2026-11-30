// Shared MardyBum Studio Shell — Sticky Frosted Chrome, Scroll Progress & Obsidian Monumental Footer

import { initMotionSystem } from "./motion.js";

const LANG_KEY = "mardybum_lang";
const THEME_KEY = "mardybum_theme";

export function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get("lang");
  if (q === "ko" || q === "en") {
    try { localStorage.setItem(LANG_KEY, q); } catch {}
    return q;
  }
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ko" || saved === "en") return saved;
  } catch {}
  return navigator.language && navigator.language.toLowerCase().startsWith("ko") ? "ko" : "en";
}

export function getInitialTheme() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get("theme");
  if (q === "light" || q === "dark") {
    try { localStorage.setItem(THEME_KEY, q); } catch {}
    return q;
  }
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {}
  return "light";
}

export function applyLangAndTheme(lang, theme) {
  document.documentElement.lang = lang;
  document.documentElement.dataset.theme = theme;
}

export function withStateHref(href, lang) {
  if (!href || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("#") || href.endsWith(".pdf")) {
    return href;
  }
  const url = new URL(href, window.location.href);
  url.searchParams.set("lang", lang);
  return url.pathname + url.search + url.hash;
}

export function renderShell({ activePage = "home", basePath = ".", stageHeader = false, onLangChange }) {
  let currentLang = getInitialLang();
  let currentTheme = getInitialTheme();
  applyLangAndTheme(currentLang, currentTheme);

  const navLabels = {
    ko: {
      skip: "본문으로 건너뛰기",
      home: "스튜디오",
      products: "작업",
      designAgent: "DESIGN Agent",
      divisions: "디비전",
      lab: "연구 랩",
      themeLight: "라이트",
      themeDark: "다크",
      footerStudio: "MardyBum 소개",
      footerStudioBody: "사람이 느끼는 감각과 불편함을 대신 정의하지 않고, 스스로 이해할 수 있는 새로운 관점을 기술과 디자인으로 구체화하는 독립 프로덕트 스튜디오입니다.",
      footerDossiers: "기술 백서 (PDF)",
      footerFull: "통합 기술 백서 — 전 트랙 (18p)",
      footerAI: "AI & 데이터 에디션 (12p)",
      footerIOS: "네이티브 iOS 에디션 (12p)",
      footerGame: "그래픽스 & 게임 에디션 (12p)",
      footerContact: "설립자 · 채널",
      footerFounder: "설립 · 엔지니어링 — 임재현 (Jaehyun Im)",
      footerLegalLeft: "© 2026 MardyBum. 개인사업자 독립 프로덕트 스튜디오.",
      footerLegalRight: "Understanding the Unspoken — 말로 표현되지 않은 것을 이해하다."
    },
    en: {
      skip: "Skip to main content",
      home: "Studio",
      products: "Works",
      designAgent: "DESIGN Agent",
      divisions: "Divisions",
      lab: "R&D Lab",
      themeLight: "Light",
      themeDark: "Dark",
      footerStudio: "About MardyBum",
      footerStudioBody: "An independent product studio translating unspoken human sensation, friction, and personal perception into tactile software and design.",
      footerDossiers: "Technical Dossiers (PDF)",
      footerFull: "Complete Studio Dossier — All Tracks (18p)",
      footerAI: "AI & Data Systems Edition (12p)",
      footerIOS: "Native iOS Products Edition (12p)",
      footerGame: "Graphics & Game Edition (12p)",
      footerContact: "Founder & Channels",
      footerFounder: "Founded & Engineered by Jaehyun Im",
      footerLegalLeft: "© 2026 MardyBum. Independent Product Studio.",
      footerLegalRight: "Understanding the Unspoken."
    }
  };

  const headerMount = document.getElementById("site-header");
  const footerMount = document.getElementById("site-footer");

  function drawChrome() {
    const t = navLabels[currentLang];
    const skipEl = document.getElementById("skip-link");
    if (skipEl) skipEl.textContent = t.skip;

    if (headerMount) {
      headerMount.className = stageHeader ? "site-header site-header--stage" : "site-header";
      headerMount.innerHTML = `
        <div class="frame site-header__inner">
          <a class="brand-wordmark" href="${withStateHref(`${basePath}/index.html`, currentLang)}" lang="en">
            <span>MardyBum</span>
            <span class="brand-wordmark__dot" aria-hidden="true"></span>
          </a>
          <nav class="site-nav" aria-label="${currentLang === "ko" ? "주 탐색" : "Primary navigation"}">
            <a href="${withStateHref(`${basePath}/index.html`, currentLang)}" ${activePage === "home" ? 'aria-current="page"' : ""}>${t.home}</a>
            <a href="${withStateHref(`${basePath}/index.html#works`, currentLang)}" ${activePage === "product" ? 'aria-current="page"' : ""}>${t.products}</a>
            <a href="${withStateHref(`${basePath}/products/design-agent.html`, currentLang)}" ${activePage === "design-agent" ? 'aria-current="page"' : ""}>${t.designAgent}</a>
            <a href="${withStateHref(`${basePath}/divisions.html`, currentLang)}" ${activePage === "divisions" ? 'aria-current="page"' : ""}>${t.divisions}</a>
            <a href="${withStateHref(`${basePath}/lab.html`, currentLang)}" ${activePage === "lab" ? 'aria-current="page"' : ""}>${t.lab}</a>
          </nav>
          <div class="site-controls">
            <button type="button" class="ctrl-btn" id="lang-toggle" aria-label="Switch language">
              ${currentLang === "ko" ? "<strong>KO</strong> / EN" : "KO / <strong>EN</strong>"}
            </button>
            <button type="button" class="ctrl-btn" id="theme-toggle" aria-label="Toggle theme">
              ${currentTheme === "light" ? `<strong>${t.themeLight}</strong> / ${t.themeDark}` : `${t.themeLight} / <strong>${t.themeDark}</strong>`}
            </button>
          </div>
        </div>
        <div class="header-progress" aria-hidden="true"></div>
      `;

      headerMount.querySelector("#lang-toggle")?.addEventListener("click", () => {
        currentLang = currentLang === "ko" ? "en" : "ko";
        try { localStorage.setItem(LANG_KEY, currentLang); } catch {}
        const url = new URL(window.location.href);
        url.searchParams.set("lang", currentLang);
        window.history.replaceState({}, "", url);
        applyLangAndTheme(currentLang, currentTheme);
        drawChrome();
        if (onLangChange) onLangChange(currentLang);
      });

      headerMount.querySelector("#theme-toggle")?.addEventListener("click", () => {
        currentTheme = currentTheme === "light" ? "dark" : "light";
        try { localStorage.setItem(THEME_KEY, currentTheme); } catch {}
        applyLangAndTheme(currentLang, currentTheme);
        drawChrome();
      });
    }

    if (footerMount) {
      footerMount.className = "site-footer";
      footerMount.innerHTML = `
        <div class="frame">
          <div class="footer-grid">
            <div>
              <p class="footer-heading">${t.footerStudio}</p>
              <p style="max-width: 40ch; color: var(--obsidian-muted); font-size: 0.93rem;">${t.footerStudioBody}</p>
              <p style="margin-top: 1.25rem; font-size: 0.82rem; color: var(--obsidian-muted);">${t.footerFounder}</p>
            </div>
            <div>
              <p class="footer-heading">${t.footerDossiers}</p>
              <ul class="footer-links">
                <li><a href="${basePath}/pdf/Im_Jaehyun_Portfolio_Full.pdf" target="_blank" rel="noopener">${t.footerFull}</a></li>
                <li><a href="${basePath}/pdf/Im_Jaehyun_Portfolio_AI_Data.pdf" target="_blank" rel="noopener">${t.footerAI}</a></li>
                <li><a href="${basePath}/pdf/Im_Jaehyun_Portfolio_iOS.pdf" target="_blank" rel="noopener">${t.footerIOS}</a></li>
                <li><a href="${basePath}/pdf/Im_Jaehyun_Portfolio_Game_Graphics.pdf" target="_blank" rel="noopener">${t.footerGame}</a></li>
              </ul>
            </div>
            <div>
              <p class="footer-heading">${t.footerContact}</p>
              <ul class="footer-links">
                <li><a href="mailto:acertainromance401@gmail.com">acertainromance401@gmail.com</a></li>
                <li><a href="https://github.com/acertainromance401" target="_blank" rel="noopener">GitHub · @acertainromance401</a></li>
                <li><a href="https://www.npmjs.com/package/@acertainromance401/design-mcp" target="_blank" rel="noopener">npm · @acertainromance401/design-mcp</a></li>
                <li><a href="https://apps.apple.com/us/app/rival-boxing/id6799909429" target="_blank" rel="noopener">App Store · MardyBum Releases</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-monument" aria-hidden="true" lang="en">MardyBum</div>
          <div class="footer-legal">
            <span>${t.footerLegalLeft}</span>
            <span>${t.footerLegalRight}</span>
          </div>
        </div>
      `;
    }
  }

  drawChrome();
  initMotionSystem();
  return {
    getLang: () => currentLang
  };
}
