// Instrument 02 · STACK112 — 36-Run Hybrid RAG Ablation & SummaryEvidencePlanner Inspector
// Strictly unified Obsidian · Ivory · Surgical Vermilion palette & thesis-accurate boundary claims.

export function mountStack112Instrument(mountEl, lang) {
  let searchMode = "bm25"; // bm25 | dense | hybrid
  let usePlanner = true;

  const MODES = {
    bm25: {
      latency: "0.023 – 0.062 s",
      latencyPct: 7,
      bestForKo: "정확한 법률 용어 · 사건번호 · 조문 키워드 (‘통신매체이용음란’, ‘제13조’)",
      bestForEn: "Exact statutory terms, case IDs, and legal phrases (SQLite FTS5 BM25)",
      noteKo: "모델 로딩 없이 즉시 응답하며 고유 법률 용어 매칭에서 가장 빠르고 정확합니다.",
      noteEn: "Zero neural warm-up overhead; unmatched precision on exact legal terminology."
    },
    dense: {
      latency: "0.526 – 0.809 s",
      latencyPct: 92,
      bestForKo: "일상어 풀어서 질문할 때 (‘송금 메모에 욕설 적은 경우도 처벌돼?’)",
      bestForEn: "Colloquial everyday phrasing without exact statutory vocabulary (E5 Dense)",
      noteKo: "주의: 127개 판례 코사인 점수가 [0.7503 – 0.8861] 좁은 구간에 밀집해 단순 ‘0.30 임계값’이 무력화됨을 실험으로 규명했습니다.",
      noteEn: "Key finding: All 127 precedent cosine scores cluster tightly in [0.7503, 0.8861], defeating naive 0.30 similarity cutoffs."
    },
    hybrid: {
      latency: "0.545 – 0.840 s",
      latencyPct: 97,
      bestForKo: "법률 용어와 상황 설명이 섞인 복합 질문 (BM25 + E5 RRF 순위 융합)",
      bestForEn: "Mixed statutory + situational queries via Reciprocal Rank Fusion (RRF)",
      noteKo: "절대 코사인 수치 대신 두 검색기의 ‘순위(Rank)’만 결합해 임계값 밀집 문제를 우회합니다.",
      noteEn: "Fuses rank positions via RRF rather than raw cosine scores, bypassing dense score compression."
    }
  };

  function renderUI() {
    const m = MODES[searchMode];
    mountEl.innerHTML = `
      <div class="instrument__bar">
        <span class="instrument__id">STACK112 · Retrieval &amp; Evidence Stage</span>
        <span class="instrument__status">On-Device · Llama 3.2 1B Q4 · KV -69%</span>
      </div>
      <h2 class="instrument__title">${lang === "ko" ? "온디바이스 판례 검색 지연 비교 & 근거 요약 플래너 검증기" : "Retrieval Latency Ablation & Evidence-Planner Inspector"}</h2>
      <p class="instrument__desc">${lang === "ko"
        ? "검색 엔진 3종의 실제 36회 실험 지연을 비교하고, 아래에서 ‘1B 소형 AI 단독 자유 생성’과 ‘SummaryEvidencePlanner + 규칙 폴백 결합 구조’의 입력·주문 보존 차이를 직접 대조해 보세요."
        : "Compare measured 36-run latency across retrieval engines, and toggle SummaryEvidencePlanner to inspect how input evidence and court dispositions are isolated from 1B generator drift."}</p>

      <div class="instrument__controls">
        <button type="button" class="inst-btn ${searchMode === "bm25" ? "is-active" : ""}" data-s="bm25">BM25 (FTS5 · 0.023s)</button>
        <button type="button" class="inst-btn ${searchMode === "dense" ? "is-active" : ""}" data-s="dense">E5 Dense (0.526s)</button>
        <button type="button" class="inst-btn ${searchMode === "hybrid" ? "is-active" : ""}" data-s="hybrid">Hybrid RRF (0.545s)</button>
        <button type="button" class="inst-btn inst-btn--action" id="s-planner-btn" aria-pressed="${usePlanner}">
          ${usePlanner
            ? (lang === "ko" ? "경로: SummaryEvidencePlanner + 규칙 폴백 ON" : "Pipeline: EvidencePlanner + Rule Fallback ON")
            : (lang === "ko" ? "경로: 1B Q4 단독 자유 생성 (주문 0/3)" : "Pipeline: Raw 1B Q4 Free Gen (0/3 Verdicts)")}
        </button>
      </div>

      <div class="inst-readouts" style="margin-top:1.25rem;">
        <div>
          <div class="inst-readout__label">${lang === "ko" ? "웜 검색 응답 지연 (36회 실측)" : "Warm Retrieval Latency"}</div>
          <div class="inst-readout__val">${m.latency}</div>
          <div class="inst-readout__sub">${lang === "ko" ? m.bestForKo : m.bestForEn}</div>
        </div>
        <div>
          <div class="inst-readout__label">${lang === "ko" ? "입력 근거 · 주문 확보율" : "Evidence & Disposition Retention"}</div>
          <div class="inst-readout__val ${usePlanner ? "" : "inst-readout__val--amber"}">${usePlanner ? "50.0% · 3 / 3" : "16.7% · 0 / 3"}</div>
          <div class="inst-readout__sub">${usePlanner ? (lang === "ko" ? "역할별 문장 복원 + 규칙 폴백 보완" : "Role-based extraction + rule fallback") : (lang === "ko" ? "원시 1B 인용 형식 0/9 실패" : "Raw 1B structured citations 0/9")}</div>
        </div>
        <div>
          <div class="inst-readout__label">${lang === "ko" ? "E5 코사인 점수 밀집 구간" : "E5 Cosine Score Band"}</div>
          <div class="inst-readout__val">0.7503 – 0.8861</div>
          <div class="inst-readout__sub">${lang === "ko" ? "127건 전수 실측 · 0.30 컷 무력화 규명" : "127 docs clustered above 0.75"}</div>
        </div>
      </div>

      <div class="inst-meter-list">
        <div>
          <div class="inst-meter__head"><span>${lang === "ko" ? "검색 응답 시간 비율" : "Relative Retrieval Time"}</span><span>${m.latency}</span></div>
          <div class="inst-meter__track"><div class="inst-meter__fill ${searchMode === "bm25" ? "" : "inst-meter__fill--amber"}" style="width:${m.latencyPct}%"></div></div>
        </div>
      </div>

      <div class="inst-diff">
        <div class="inst-diff__pane" style="opacity:${usePlanner ? 0.56 : 1}; border-color:${!usePlanner ? "#c82d14" : "rgba(244,241,234,0.16)"};">
          <div class="inst-diff__head">${lang === "ko" ? "1B Q4 단독 자유 생성 (폴백 차단 연구 경로)" : "Raw 1B Q4 Generation (Unassisted Research Path)"}</div>
          <p style="color:#cbc6bc; line-height:1.62;">
            ${lang === "ko"
              ? "“성폭력처벌법 관련 사건으로 통신매체를 이용한 행위에 대해 법원이 심리하였다…”<br><span style='color:#e25d42; font-family:var(--font-mono); font-size:0.77rem;'>→ 핵심 쟁점 일반화 손실 · 원시 출력 주문 보존 0/3 · 정형 인용 0/9</span>"
              : "“The court reviewed an offense involving communication media under the Act…”<br><span style='color:#e25d42; font-family:var(--font-mono); font-size:0.77rem;'>→ Lost specific holding · Raw 1B disposition recall 0/3 · Citations 0/9</span>"}
          </p>
        </div>
        <div class="inst-diff__pane" style="opacity:${usePlanner ? 1 : 0.6}; border-color:${usePlanner ? "#faf8f4" : "rgba(244,241,234,0.16)"};">
          <div class="inst-diff__head">${lang === "ko" ? "SummaryEvidencePlanner + RAGGrounding + 규칙 폴백" : "SummaryEvidencePlanner + RAGGrounding + Rule Fallback"}</div>
          <p style="color:#f4f1ea; line-height:1.62;">
            ${lang === "ko"
              ? "<strong>[핵심 쟁점]</strong> 전자금융거래 ‘송금메모’가 제13조의 ‘통신매체’에 해당하는지 여부 (적극)<br><strong>[판결 주문]</strong> 원문 주문 3/3 입력 확보 후 미검증 생성 시 규칙 기반 폴백 보충<br><span style='color:#d6d1c7; font-family:var(--font-mono); font-size:0.77rem;'>→ 입력 핵심 보존 16.7% → 50.0% · 생성 병목 정량 분리 후 출시</span>"
              : "<strong>[Core Issue]</strong> Whether bank-transfer 'remittance memo' constitutes 'communication media' under Art. 13<br><strong>[Disposition]</strong> 3/3 verbatim rulings extracted into input; rule fallback guards raw 1B drift<br><span style='color:#d6d1c7; font-family:var(--font-mono); font-size:0.77rem;'>→ Input retention 16.7% → 50.0% · Generation bottleneck isolated</span>"}
          </p>
        </div>
      </div>

      <p class="inst-note">${lang === "ko" ? m.noteKo : m.noteEn}</p>
    `;

    mountEl.querySelectorAll("[data-s]").forEach((btn) => {
      btn.addEventListener("click", () => {
        searchMode = btn.dataset.s;
        renderUI();
      });
    });

    mountEl.querySelector("#s-planner-btn").addEventListener("click", () => {
      usePlanner = !usePlanner;
      renderUI();
    });
  }

  renderUI();
}
