// Instrument 04 · RIVAL — Deterministic HabitMemory (32-Sample, 0.94 Exponential Decay, Round-Frozen Snapshot)

const ACTIONS = [
  { id: "jab", ko: "잽 (Jab)", en: "Jab", counterKo: "우측 더킹 카운터", counterEn: "Right-Slip Counter" },
  { id: "cross", ko: "크로스 (Cross)", en: "Cross", counterKo: "좌측 더킹 카운터", counterEn: "Left-Slip Counter" },
  { id: "hook", ko: "가드 훅 (Hook)", en: "Guard Hook", counterKo: "백스텝 후 직선 반격", counterEn: "Backstep Cross" },
  { id: "upper", ko: "더킹 어퍼 (Uppercut)", en: "Duck Uppercut", counterKo: "클린치/가드 유도 후 반격", counterEn: "High-Guard Bait" }
];

export function mountRivalInstrument(mountEl, lang) {
  let roundNum = 1;
  let pendingHistory = ["jab", "jab", "cross", "jab"]; // Current round un-committed buffer
  let committedWeights = { jab: 0.85, cross: 0.85, hook: 0.85, upper: 0.85 };

  function computeWeights(history) {
    const window32 = history.slice(-32);
    const scores = { jab: 0, cross: 0, hook: 0, upper: 0 };
    let totalWeight = 0;
    // Exponential decay 0.94 from newest to oldest
    for (let i = 0; i < window32.length; i++) {
      const action = window32[window32.length - 1 - i];
      const w = Math.pow(0.94, i);
      scores[action] += w;
      totalWeight += w;
    }
    const result = {};
    ACTIONS.forEach((a) => {
      const share = totalWeight > 0 ? scores[a.id] / totalWeight : 0.25;
      // Map share [0..1] around neutral 0.25 -> clamped [0.50, 1.20]
      const raw = 0.50 + share * 1.45;
      result[a.id] = Math.max(0.50, Math.min(1.20, raw));
    });
    return result;
  }

  function renderUI() {
    const previewWeights = computeWeights(pendingHistory);
    let topHabit = ACTIONS[0];
    ACTIONS.forEach((a) => {
      if (committedWeights[a.id] > committedWeights[topHabit.id]) topHabit = a;
    });

    mountEl.innerHTML = `
      <div class="instrument__bar">
        <span class="instrument__id">RIVAL · HabitMemory Stage</span>
        <span class="instrument__status">Round ${roundNum} · Window ${pendingHistory.slice(-32).length}/32</span>
      </div>
      <h2 class="instrument__title">${lang === "ko" ? "내 공격 버릇을 기억하는 ‘라운드 동결’ 카운터 샌드박스" : "Live HabitMemory & Round-Frozen Counter Sandbox"}</h2>
      <p class="instrument__desc">${lang === "ko"
        ? "공격 버튼을 여러 번 눌러도 해당 라운드 도중에는 보스의 가중치가 몰래 바뀌지 않습니다(‘동결됨’). ‘라운드 종료’를 누르는 순간 최근 32개 습관이 0.94 비율로 감쇠 반영되어 다음 라운드 보스의 반격 태세가 바뀝니다."
        : "Notice that throwing punches mid-round does NOT secretly mutate the rival's active weights. Only when you press ‘End Round’ does the 0.94-decayed 32-sample memory lock in for the next round."}</p>

      <div class="instrument__controls">
        ${ACTIONS.map((a) => `
          <button type="button" class="inst-btn" data-strike="${a.id}">
            + ${lang === "ko" ? a.ko : a.en}
          </button>
        `).join("")}
        <button type="button" class="inst-btn inst-btn--action" id="r-commit">
          ${lang === "ko" ? "라운드 종료 → 다음 라운드 기억 반영" : "End Round → Commit Habit Snapshot"}
        </button>
        <button type="button" class="inst-btn" id="r-reset">
          ${lang === "ko" ? "초기화" : "Reset"}
        </button>
      </div>

      <div class="instrument__grid">
        <div>
          <div class="inst-readouts">
            <div>
              <div class="inst-readout__label">${lang === "ko" ? "현재 라운드 보스 노림수" : "Active Boss Counter Focus"}</div>
              <div class="inst-readout__val inst-readout__val--amber" style="font-size:1.02rem;">
                ${roundNum === 1 ? (lang === "ko" ? "기본 탐색 자세 (중립)" : "Neutral Scouting Stance") : (lang === "ko" ? topHabit.counterKo : topHabit.counterEn)}
              </div>
              <div class="inst-readout__sub">${lang === "ko" ? "라운드 중 변칙 변경 없음 (Frozen)" : "Frozen throughout Round " + roundNum}</div>
            </div>
            <div>
              <div class="inst-readout__label">${lang === "ko" ? "누적 입력 (최근 10회)" : "Recent Strike Tape"}</div>
              <div class="inst-readout__val inst-readout__val--cyan" style="font-size:0.86rem; word-break:break-all;">
                ${pendingHistory.slice(-10).map((x) => x.toUpperCase()).join(" · ")}
              </div>
              <div class="inst-readout__sub">${lang === "ko" ? "최신 입력 가중치 1.00, 이전 0.94^k" : "Newest = 1.00, older × 0.94^k"}</div>
            </div>
          </div>

          <div class="inst-meter-list">
            ${ACTIONS.map((a) => {
              const activeW = committedWeights[a.id];
              const nextW = previewWeights[a.id];
              const pct = Math.round(((activeW - 0.5) / 0.7) * 100);
              return `
                <div>
                  <div class="inst-meter__head">
                    <span>${lang === "ko" ? a.ko : a.en}</span>
                    <span>${lang === "ko" ? `현재 보스 대비율 ${activeW.toFixed(2)}× (대기 중: ${nextW.toFixed(2)}×)` : `Active ${activeW.toFixed(2)}× (Queued: ${nextW.toFixed(2)}×)`}</span>
                  </div>
                  <div class="inst-meter__track">
                    <div class="inst-meter__fill ${activeW > 1.02 ? "inst-meter__fill--amber" : ""}" style="width:${Math.max(8, pct)}%"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="inst-diff__pane" style="background:#0d1115;">
          <div class="inst-diff__head">${lang === "ko" ? "왜 신경망(RL) 대신 이 수식을 채택했는가?" : "Why Deterministic Decay Beat Online RL"}</div>
          <p style="color:#cfd7df; font-size:0.9rem; line-height:1.65;">
            ${lang === "ko"
              ? "1) 온라인 강화학습은 라운드 도중 확률이 흔들려 플레이어가 ‘운 나쁜 랜덤’으로 오해합니다.<br>2) 가중치를 [0.50, 1.20] 구간으로 제한하고 라운드 사이에만 갱신하면, 플레이어가 ‘방금 라운드에서 내가 잽만 너무 썼구나!’라고 스스로 자기 버릇을 깨닫고 다음 라운드 전략을 바꾸는 성장이 일어납니다."
              : "1) Mid-round RL policy shifts feel like unfair RNG to human players.<br>2) Clamping weights to [0.50, 1.20] and committing strictly between rounds lets players recognize their own unconscious bias and intentionally adapt next round."}
          </p>
        </div>
      </div>
    `;

    mountEl.querySelectorAll("[data-strike]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pendingHistory.push(btn.dataset.strike);
        if (pendingHistory.length > 64) pendingHistory = pendingHistory.slice(-32);
        renderUI();
      });
    });

    mountEl.querySelector("#r-commit").addEventListener("click", () => {
      committedWeights = computeWeights(pendingHistory);
      roundNum += 1;
      renderUI();
    });

    mountEl.querySelector("#r-reset").addEventListener("click", () => {
      roundNum = 1;
      pendingHistory = ["jab", "jab", "cross", "jab"];
      committedWeights = { jab: 0.85, cross: 0.85, hook: 0.85, upper: 0.85 };
      renderUI();
    });
  }

  renderUI();
}
