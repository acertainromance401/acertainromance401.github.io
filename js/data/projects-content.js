// Complete Bilingual Product Stories + Plain-Language & Deep-Spec 8-Step Engineering Dossiers (KO / EN)
// Zero fabricated metrics; strict [Device Measured] / [Simulator Measured] / [Estimated] labeling.

export const PROJECTS = [
  {
    slug: "weashion",
    order: "01",
    tracks: ["ios", "game"],
    appStoreUrl: "https://apps.apple.com/app/id6828449533",
    repoUrl: "https://github.com/acertainromance401/Weashion",
    heroImg: "assets/studio/weashion-studio.webp",
    heroFallback: "assets/studio/weashion-studio.jpg",
    ko: {
      name: "WEASHION",
      domain: "3D 가상 피팅룸 · 신체 치수 기반 착용 경험",
      status: "App Store 정식 출시 (v1.0 · id6828449533)",
      lens: "INDIVIDUALITY OVER GENERALIZATION · 착용감의 구체화",
      hook: "같은 ‘M 사이즈’라도 내 어깨와 가슴에 닿는 여유는 사람마다 다릅니다. 평균 사이즈표 대신 내 몸 치수와 3D 다중 레이어 충돌로 착용감을 미리 확인합니다.",
      summary: "온라인 쇼핑몰의 ‘175cm / 70kg = L 추천’ 같은 평균 공식이 놓치는 개인별 체형 차이에 주목했습니다. 상용 게임 엔진 없이 Swift와 C++17(Bullet 충돌 기하)로 피부·이너·아우터의 겹침을 직접 계산해 그림이 아닌 숫자와 실루엣으로 내 핏을 비교합니다.",
      metrics: [
        "4슬롯 의류 풀이: 80.89s → 51.90s (-36%, 시뮬레이터 C++ -O2)",
        "재착용 캐시 응답: 9.43s → 0.072ms (동일 조합 즉시 복원)",
        "아우터 피부 관통: 17.85mm → 1.04mm (24-스윕 백트래킹)"
      ],
      specs: [
        { dt: "출시 상태", dd: "App Store v1.0", tag: "[출시 확인 · 2026-11]" },
        { dt: "4슬롯 전체 계산", dd: "80.89s → 51.90s (-36%)", tag: "[시뮬레이터 C++ -O2 실측]" },
        { dt: "봄버 피부 관통", dd: "17.85mm → 1.04mm", tag: "[시뮬레이터 실측]" },
        { dt: "자동 검증 테스트", dd: "139개 통과", tag: "[스위트 실측 · 의류 간 잔여 겹침 62.20mm 명시]" }
      ],
      heroCaptionLeft: "WEASHION — 오늘의 기온 기반 착장 제안과 개인 체형 3D 피팅룸",
      heroCaptionRight: "SwiftUI + SceneKit + 자체 C++17 Bullet 충돌 래퍼 (1,195 LOC)",
      steps: [
        {
          num: "01",
          title: "문제 정의 — 왜 ‘평균 사이즈표’는 늘 실패하는가",
          plain: "키는 같아도 어깨가 넓은 사람과 상체가 긴 사람이 같은 옷을 입으면 전혀 다른 핏이 나옵니다. 기존 쇼핑몰의 평균 추천표나 단순 2D 이미지 합성은 옷이 어디서 당기고 어디서 남는지 알려주지 못했습니다.",
          tech: "개인 신체 치수(키·체중·가슴·어깨·허리)와 의류 실측 단면을 3D 마네킹 및 메쉬 변형으로 직접 연결하고, 여러 벌을 겹쳐 입을 때 발생하는 관통 문제를 온디바이스에서 해결하는 것이 핵심 과제였습니다."
        },
        {
          num: "02",
          title: "작동 원리 — 수만 개의 옷감 조각을 빠르게 부딪혀 보는 법",
          plain: "티셔츠 위에 후드와 점퍼를 겹쳐 입을 때 모든 삼각형 조각을 일일이 비교하면 스마트폰이 멈춥니다. 그래서 몸과 안쪽 옷을 ‘큰 상자 안의 작은 상자(BVH 공간 트리)’로 미리 묶어 실제로 닿는 부위만 순식간에 찾아냈습니다.",
          tech: "Bullet 3.25 전체 물리 엔진 대신 경량 수학·충돌 모듈(LinearMath + BulletCollision)만 C++17(ClothPhysics.cpp, 1,195 LOC)로 직접 감쌌습니다. 피부(Group 0)와 안쪽 의류(Group 1–3)를 하나의 트리에 섞지 않고 표면별 독립 BVH 트리로 분리해 안쪽 옷이 피부를 가려버리는 오판정을 원천 차단했습니다.",
          bullets: [
            "양면 광선 교차(Two-sided Ray Intersection) + 피부 접선 슬라이딩: 옷감이 몸 안쪽으로 파고들지 않고 표면을 타고 자연스럽게 미끄러지도록 유도",
            "신발·하의처럼 소매가 없는 의류는 팔 영역 탐색을 건너뛰고(hasArms/hasTorso 컬링), 광선 역방향 나눗셈(inverseDirection)을 미리 캐싱해 연산량 절감"
          ]
        },
        {
          num: "03",
          title: "시스템 아키텍처 — Swift 화면과 C++ 물리 솔버의 분리",
          plain: "사용자가 만지는 화면과 치수 입력은 깔끔한 iOS 네이티브(SwiftUI)로, 무거운 3D 옷감 보정 계산은 빠른 C++ 엔진으로 역할을 나누고 캐시 계층을 두어 한 번 입어본 조합은 0.0001초 안에 다시 열리게 했습니다.",
          tech: "Swift(약 19.5k LOC) ↔ C 브리지 ↔ C++17 ClothPhysics 구조 위에 체형·사이즈·슬롯 해시 키 캐시를 결합했습니다.",
          diagram: `[신체 치수 · 의류 실측 입력 (SwiftUI)]
        │
        ▼
[파라메트릭 마네킹 & 슬롯 조합 캐시 검사] ──(Hit: 0.072 ms)──▶ [SceneKit 3D 즉시 렌더링]
        │ (Miss)
        ▼
[C++17 ClothPhysics 솔버 (BulletCollision 3.25)]
  ├─ Group 0: 피부 표면 독립 BVH 트리
  ├─ Group 1–3: 이너 의류 표면별 독립 BVH 트리
  └─ weashion_cloth_project_shape (24-스윕 로컬 백트래킹)
        │
        ▼
[면 왜곡 검증 (면적 ≥10%, 법선 회전 ≤60°) 통과 시 반영 / 위험 시 원본 안전 복귀]`
        },
        {
          num: "04",
          title: "핵심 구현 — 모양이 찌그러지지 않게 밀어내는 ‘24단계 백트래킹’",
          plain: "겉옷을 바깥으로 억지로 밀어내면 옷 주름이 종이처럼 찢어지거나 뒤집힐 수 있습니다. 그래서 24번에 걸쳐 조금씩 부드럽게 밀어내되, 삼각형 모양이 심하게 찌그러지면 즉시 이전 안전 상태로 되돌리는 안전장치를 직접 구현했습니다.",
          tech: "weashion_cloth_project_shape 함수에서 최대 24회 스윕하며 각 삼각형 면적이 원본의 10% 이상 유지되고 법선 각도 변화가 60° 이하인지 전수 검사합니다. 기준 미달 시 억지 변형 대신 0을 반환해 메쉬 파손을 방지합니다."
        },
        {
          num: "05",
          title: "실험 및 성능 검증 — 솔직하게 측정한 개선폭과 남은 한계",
          plain: "최적화 전후를 동일한 조건에서 반복 측정해 계산 시간을 36% 줄이고 피부 뚫림을 1mm 수준으로 잡았습니다. 동시에 두꺼운 옷끼리 아직 겹치는 한계 수치도 숨기지 않고 앱 안의 안내문으로 투명하게 공개했습니다.",
          tech: "iOS 시뮬레이터(C++ -O2 Release 빌드) 기준 정량 측정 결과입니다. 실기기 A/M 시리즈 칩셋의 발열·배터리 프로파일은 별도 분리해 추정하지 않았습니다.",
          table: {
            headers: ["검증 항목", "개선 전", "개선 후", "비고 및 검증 경계"],
            rows: [
              ["4슬롯 전체 착장 풀이", "80.89 s", "51.90 s (-36%)", "[시뮬레이터 C++ -O2 실측]"],
              ["동일 조합 재착용(캐시)", "9.43 s", "0.072 ms", "[시뮬레이터 실측] 해시 캐시 히트"],
              ["봄버 아우터 피부 관통", "17.85 mm", "1.04 mm", "[시뮬레이터 실측] 독립 BVH + 백트래킹"],
              ["의류-의류 간 최대 잔여 겹침", "—", "62.20 mm", "[한계 투명 명시] 정적 형상 보존 방식의 잔여 겹침"]
            ]
          }
        },
        {
          num: "06",
          title: "문제 해결 — 안쪽 옷이 피부를 가려버리던 현상 해결",
          plain: "처음에는 몸과 티셔츠를 한 상자에 합쳐서 검사했더니, 겉옷이 티셔츠 뒤의 피부를 제대로 인식하지 못해 겨드랑이와 등 쪽이 뚫고 들어갔습니다. 몸과 각 옷의 상자를 완전히 분리해 해결했습니다.",
          tech: "단일 통합 메쉬 BVH에서 발생하던 내부 차폐(Self-occlusion) 문제를 그룹별 독립 BVH 순회와 양면 법선 투영으로 해결해 봄버 아우터의 피부 관통을 17.85mm에서 1.04mm로 낮췄습니다."
        },
        {
          num: "07",
          title: "배운 점과 향후 방향 — 그림이 아니라 숫자가 기준이 되는 경험",
          plain: "예쁜 그래픽으로 완벽한 척 포장하기보다 ‘어디가 얼마나 여유 있고 어디는 정적 근사치인지’ 솔직하게 알려줄 때 사용자가 자신의 체형을 더 잘 이해한다는 것을 확인했습니다.",
          tech: "향후 Apple Metal Compute 셰이더 기반 병렬 정점 투영으로 최초 착용 계산 시간을 1초 미만으로 단축하고, 실기기 WeatherKit 라이브 연동을 확장할 계획입니다."
        }
      ]
    },
    en: {
      name: "WEASHION",
      domain: "3D Virtual Fitting Room · Body-Proportion Experience",
      status: "Live on the App Store (v1.0 · id6828449533)",
      lens: "INDIVIDUALITY OVER GENERALIZATION · TANGIBLE FIT",
      hook: "Two people wearing ‘Medium’ never feel the same tension across the shoulders. WEASHION replaces average size charts with your actual body measurements and 3D multi-layer garment projection.",
      summary: "Generic e-commerce tables (‘175 cm / 70 kg = Large’) flatten human proportions. Built natively in Swift and C++17 (wrapping Bullet collision geometry without any game engine), WEASHION resolves multi-layer skin and garment contact so you read fit through both silhouette and numbers.",
      metrics: [
        "4-Slot Solve Time: 80.89s → 51.90s (-36%, Simulator C++ -O2)",
        "Warm Fit Cache: 9.43s → 0.072ms instant restore",
        "Outerwear Skin Penetration: 17.85mm → 1.04mm (24-sweep backtracking)"
      ],
      specs: [
        { dt: "Release Status", dd: "App Store v1.0", tag: "[Verified Live · Nov 2026]" },
        { dt: "4-Slot Full Solve", dd: "80.89s → 51.90s (-36%)", tag: "[Simulator C++ -O2 Measured]" },
        { dt: "Bomber Skin Overlap", dd: "17.85mm → 1.04mm", tag: "[Simulator Measured]" },
        { dt: "Automated Suite", dd: "139 Tests Passing", tag: "[62.20mm garment-garment limit disclosed]" }
      ],
      heroCaptionLeft: "WEASHION — Weather-aware daily styling & personal proportion 3D fitting room",
      heroCaptionRight: "SwiftUI + SceneKit + Custom C++17 Bullet Collision Solver (1,195 LOC)",
      steps: [
        {
          num: "01",
          title: "Problem Definition — Why Average Size Charts Fail Individuals",
          plain: "Two people with the same height and weight can have completely different shoulder widths and torso lengths. Standard size charts and flat 2D overlays never tell you where a garment pulls tight or drapes loose on your body.",
          tech: "The engineering goal was to map personal body measurements and garment flat specs onto a parametric 3D mannequin and solve multi-layer garment penetration locally on mobile hardware."
        },
        {
          num: "02",
          title: "How It Works — Hierarchical Boxes Instead of Brute-Force Checks",
          plain: "Checking tens of thousands of fabric triangles against each other one by one freezes a phone. Instead, WEASHION groups the body and each inner garment into nested spatial boxes (BVH trees) so only touching regions are tested.",
          tech: "Wrapped only Bullet 3.25 LinearMath and BulletCollision in C++17 (ClothPhysics.cpp, 1,195 LOC). Crucially, skin (Group 0) and inner garments (Groups 1–3) are stored in separate surface-specific BVH trees rather than a merged mesh.",
          bullets: [
            "Two-sided ray intersection with skin-tangent sliding prevents vertices from tunneling inward.",
            "Subtree culling (hasArms/hasTorso) and cached ray reciprocals (inverseDirection) eliminate redundant traversal."
          ]
        },
        {
          num: "03",
          title: "System Architecture — Native Swift UI + C++17 Collision Core",
          plain: "Clean SwiftUI handles body editing and measurement comparison, while heavy 3D cloth projection runs in compiled C++ with a deterministic hash cache that re-opens tried outfits in under a millisecond.",
          tech: "19.5k LOC Swift client bridged via C ABI to ClothPhysics.cpp with measurement-keyed geometry caching.",
          diagram: `[Body Proportions & Garment Specs (SwiftUI)]
        │
        ▼
[Parametric Mannequin & Hash Cache] ──(Hit: 0.072 ms)──▶ [SceneKit 3D Viewport]
        │ (Miss)
        ▼
[C++17 ClothPhysics Solver (BulletCollision 3.25)]
  ├─ Group 0: Dedicated Skin Surface BVH
  ├─ Groups 1–3: Per-Layer Inner Garment BVHs
  └─ weashion_cloth_project_shape (24-Sweep Local Backtracking)
        │
        ▼
[Mesh Safety Gate (Area ≥10%, Normal Turn ≤60°) → Commit or Safe Fallback]`
        },
        {
          num: "04",
          title: "Core Implementation — Shape-Preserving 24-Sweep Backtracking",
          plain: "Pushing outer fabric outward aggressively can tear or invert triangles like crumpled paper. Our solver nudges vertices across 24 gentle sweeps and automatically rolls back if any triangle distorts beyond safe limits.",
          tech: "weashion_cloth_project_shape validates every triangle post-projection (retaining ≥10% original area and ≤60° normal rotation), returning 0 to preserve clean geometry whenever forced projection risks artifacts."
        },
        {
          num: "05",
          title: "Quantitative Validation — Honest Gains & Disclosed Boundaries",
          plain: "We cut full 4-garment calculation time by 36% and reduced skin poke-through to ~1 mm, while openly informing users inside the UI where thick garment-to-garment overlap still remains.",
          tech: "Measured on iOS Simulator with C++ -O2 optimization; physical device thermal profiling is kept strictly separate.",
          table: {
            headers: ["Metric", "Before", "After", "Verification Scope"],
            rows: [
              ["4-Slot Full Outfit Solve", "80.89 s", "51.90 s (-36%)", "[Simulator C++ -O2 Measured]"],
              ["Cached Outfit Restore", "9.43 s", "0.072 ms", "[Simulator Measured] Hash hit"],
              ["Bomber Skin Penetration", "17.85 mm", "1.04 mm", "[Simulator Measured] Independent BVHs"],
              ["Max Garment-Garment Overlap", "—", "62.20 mm", "[Disclosed Limit] Static shape-preserving bound"]
            ]
          }
        },
        {
          num: "06",
          title: "Troubleshooting — Eliminating Inner-Layer Occlusion",
          plain: "Merging skin and shirt into one collision mesh caused outer jackets to lose track of the body underneath. Splitting each layer into its own spatial tree solved armpit and back poke-through.",
          tech: "Replaced merged BVH lookup with per-group independent BVH traversal + tangent sliding, cutting bomber skin penetration by 94%."
        },
        {
          num: "07",
          title: "Insights & Next Steps — Numbers Alongside Silhouette",
          plain: "Helping people understand their own fit requires honest numbers alongside visuals rather than pretending static 3D is real cloth.",
          tech: "Next: Metal compute vertex projection for sub-second cold solves and live on-device WeatherKit telemetry."
        }
      ]
    }
  },
  {
    slug: "yugen",
    order: "02",
    tracks: ["ai", "ios"],
    appStoreUrl: "",
    repoUrl: "https://github.com/acertainromance401/SentiVision",
    heroImg: "assets/studio/yugen-studio.webp",
    heroFallback: "assets/studio/yugen-studio.jpg",
    ko: {
      name: "YUGEN · SentiVision",
      domain: "색채-감정 전시 아카이브 · 통계적 데이터 분석",
      status: "iPad 네이티브 앱 구현 · Python/Node 검증 파이프라인",
      lens: "UNDERSTANDING OVER JUDGMENT · 말로 담기 어려운 감정의 결",
      hook: "자유롭게 그린 그림 속 색채가 어떤 감정의 결에 닿아 있는지 비춰주되, 결코 사람을 진단하거나 단정하지 않는 전시 해설 공간입니다.",
      summary: "‘유현(幽玄, YUGEN)’이라는 이름처럼 말로 다 표현하기 어려운 미묘한 감각을 색채 데이터로 탐색합니다. 표본이 1개뿐인 감정을 색조 왜곡 없이 보강하고, 점수가 더 높게 나온 새 AI 모델이라도 합성 데이터 착시(누수 위험)가 있으면 채택하지 않는 정직한 데이터 과학을 적용했습니다.",
      metrics: [
        "희소 데이터 보정: 113행(단일표본 30종) → 249행(단일표본 0 · RGB 충돌 0)",
        "30회 반복 홀드아웃 검증: RF 43.19% vs KNN 38.77% (누수 위험으로 교체 보류)",
        "온디바이스 K-Means(k≤3) + 3-NN + 10대 감정군 가중 해설"
      ],
      specs: [
        { dt: "데이터셋 정제", dd: "113 → 249 표본 (83감정)", tag: "[실측 · 단일표본 0, RGB 충돌 0]" },
        { dt: "30회 반복 홀드아웃", dd: "RF 43.19% vs KNN 38.77%", tag: "[Python 실측 · 누수 방어로 KNN 유지]" },
        { dt: "전경 추출 비교", dd: "3종 알고리즘 정량 대조", tag: "[OpenCV · K-Means · GrabCut]" },
        { dt: "결과 표현 원칙", dd: "임상 진단 배제 · 전시 해설", tag: "[10대 감정군 1.0 / 0.65 가중]" }
      ],
      heroCaptionLeft: "YUGEN (SentiVision) — 드로잉 색채를 진단이 아닌 전시 카드로 비추는 크리에이티브 아카이브",
      heroCaptionRight: "SwiftUI + PencilKit + SceneKit 3D 분포 + Python 통계 검증 파이프라인",
      steps: [
        {
          num: "01",
          title: "문제 정의 — 감정을 ‘점수’로 판정하지 않고 비추는 법",
          plain: "내가 오늘 무심코 고른 색들에는 말로 설명하기 힘든 기분이 담기지만, 앱이 그것을 보고 ‘우울 80%’처럼 진단해 버리면 오히려 거부감이 듭니다. 또한 초기 색-감정 데이터(113개) 중 30개 감정은 예시가 단 1개뿐이라 공정한 성능 검증조차 불가능했습니다.",
          tech: "소규모 희소 라벨 데이터(113 rows / 83 emotions, 단일 표본 30종)의 평가 불가능성 문제를 해결하면서, 결과 해석의 윤리적·통계적 경계를 설계하는 데이터 분석 프로젝트로 수행했습니다."
        },
        {
          num: "02",
          title: "데이터 정제 원리 — 빨강이 주황으로 변하지 않게 표본 늘리기 (HSV Hybrid-C)",
          plain: "데이터가 부족하다고 RGB 숫자에 무작정 난수를 더하면 ‘진홍색’이 엉뚱한 ‘주황색’이나 ‘갈색’으로 변질됩니다. 그래서 색상 고유 각도(Hue)는 고정한 채 밝기와 채도만 아주 미세하게 조절해 색의 정체성을 완벽히 지켰습니다.",
          tech: "augment_singletons.py(138 LOC)에서 결정론적 HSV 하이브리드 C 증강을 설계했습니다. Hue는 ±1~2° 이내로 묶고 Saturation/Value만 미세 변주해 113행을 249행으로 확장하면서 단일 표본 감정 0개, 서로 다른 감정 간 동일 RGB 충돌 0건을 달성했습니다."
        },
        {
          num: "03",
          title: "시스템 아키텍처 — 온디바이스 창작 앱과 연구 검증 트랙의 분리",
          plain: "사용자가 그림을 그리는 앱은 서버 전송 없이 기기 안에서 즉시 작동해 사적인 감정을 보호하고, 모델 비교와 배포 안정성 실험은 별도의 Python·Node 연구 트랙에서 엄격히 검증했습니다.",
          tech: "iPad/iOS Swift 네이티브 분석 파이프라인과 Python 통계 실험실(test_model_comparison.py 931 LOC), Node/Canary 배포 시뮬레이션 트랙을 명확한 책임 경계로 분리했습니다.",
          diagram: `[사용자 드로잉 (PencilKit)] ──▶ [배경 제거 전경 픽셀 추출]
        │
        ▼
[자체 Swift K-Means (k≤3) 대표색 추출] ──▶ [249표본 RGB 공간 3-NN 탐색]
        │
        ▼
[10대 감정군(Family) 친연도 가중 (동일군 1.0 / 인접 0.65)] ──▶ [전시 해설 카드 & 3D 분포]`
        },
        {
          num: "04",
          title: "핵심 구현 — 흰 도화지 배경을 빼고 진짜 칠한 색만 읽기",
          plain: "도화지의 넓은 흰 여백까지 함께 평균을 내버리면 모든 그림이 ‘하얀색·무채색 감정’으로 잘못 읽힙니다. 그림에서 실제 붓질이 닿은 전경 픽셀만 골라내는 3가지 방식을 직접 비교 실험해 최적 경로를 구현했습니다.",
          tech: "research_compare_extraction.py(385 LOC)에서 OpenCV Saliency, 코너 배경 추정 마스킹, GrabCut 3종을 대조하고, 앱 내부에 외부 ML 라이브러리 의존성 없는 순수 Swift K-Means 및 최근접 탐색기를 구현했습니다."
        },
        {
          num: "05",
          title: "핵심 데이터 인사이트 — 점수가 더 높은 AI 모델을 왜 일부러 채택하지 않았는가",
          plain: "30번 반복 실험을 해보니 새 모델(RandomForest)이 기존 방식(KNN)보다 정확도가 4.4%p 더 높게 나왔습니다. 보통은 즉시 새 모델로 바꿨겠지만, 분석 결과 같은 원본 색에서 파생된 형제 표본들이 학습용과 시험용에 나뉘어 들어가 ‘미리 힌트를 본 착시(데이터 누수 위험)’가 섞여 있음을 발견하고 교체를 보류했습니다.",
          tech: "단순 정확도 숫자보다 표본 독립성(Sample Independence)이 우선한다는 통계 원칙을 지켰습니다. (참고: 별도 수업용 시뮬레이션 트랙에서는 Canary 배포 stage 100 오류율 11.04% / p95 948.4ms 감지 시 자동 롤백 파이프라인도 검증했습니다.)",
          table: {
            headers: ["30회 반복 홀드아웃 지표", "기존 KNN (유지)", "RandomForest (보류)", "통계적 의사결정 근거"],
            rows: [
              ["평균 Accuracy", "38.77%", "43.19% (±6.32%)", "[Python 30-run 실측] 외견상 +4.42%p 우세"],
              ["Weighted F1 Score", "34.72%", "41.71% (±6.15%)", "[Python 30-run 실측] 기준 마진(3%p) 통과"],
              ["프로덕션 채택 여부", "채택 유지", "교체 보류", "HSV 파생 표본 간 비독립성(누수 위험) 확인"]
            ]
          }
        },
        {
          num: "06",
          title: "문제 해결 & 철학적 일관성 — 83개 세분 감정의 흔들림 완화",
          plain: "색이 아주 조금만 바뀌어도 전혀 다른 감정 단어가 튀어나오지 않도록, 83개 감정을 ‘온기·차분·활력·긴장’ 등 10개 큰 가족으로 묶어 결이 비슷한 감정이 자연스럽게 함께 읽히도록 설계했습니다.",
          tech: "emotion_family_classification.csv 기반 10대 감정군 계층(동일 패밀리 가중치 1.0, 교차 0.65)을 도입해 희소 다중 분류의 분산을 완화하고 ‘판단이 아닌 이해’라는 MardyBum 원칙을 코드로 구현했습니다."
        }
      ]
    },
    en: {
      name: "YUGEN · SentiVision",
      domain: "Color-Emotion Exhibition Archive · Statistical Data Analysis",
      status: "Native iPad App Implemented · Python/Node Validation Lab",
      lens: "UNDERSTANDING OVER JUDGMENT · READING SUBTLE ATMOSPHERE",
      hook: "When you draw freely, the colors you choose hold an atmosphere words rarely catch. YUGEN reflects those hues as gallery commentary — never as a clinical score or verdict.",
      summary: "Named after yūgen (subtle, profound grace beyond words), this project pairs an on-device creative sanctuary with rigorous statistical analysis — resolving 30 singleton emotion classes without hue drift and intentionally withholding a higher-scoring RandomForest model upon detecting synthetic data leakage risk.",
      metrics: [
        "Dataset Curation: 113 rows (30 singletons) → 249 rows (0 singletons · 0 RGB collisions)",
        "30-Run Repeated Holdout: RF 43.19% vs KNN 38.77% (RF withheld due to leakage risk)",
        "On-Device K-Means(k≤3) + 3-NN + 10 Emotion-Family Affinity Weighting"
      ],
      specs: [
        { dt: "Dataset Integrity", dd: "113 → 249 Samples (83 Emotions)", tag: "[0 Singletons · 0 RGB Collisions]" },
        { dt: "30-Run Holdout", dd: "RF 43.19% vs KNN 38.77%", tag: "[RF withheld on independence grounds]" },
        { dt: "Foreground Study", dd: "3 Extractors Benchmarked", tag: "[Saliency · Corner Mask · GrabCut]" },
        { dt: "UX Boundary", dd: "Gallery Note, Never Diagnosis", tag: "[10 Emotion Families · 1.0 / 0.65]" }
      ],
      heroCaptionLeft: "YUGEN (SentiVision) — Reflecting chosen drawing palettes as gallery notes rather than clinical labels",
      heroCaptionRight: "SwiftUI + PencilKit + SceneKit 3D Space + 931-LOC Python Statistical Suite",
      steps: [
        {
          num: "01",
          title: "Problem Definition — Reflecting Emotion Without Diagnosing People",
          plain: "Handing someone a cold label like ‘80% Sadness’ from a drawing violates how human emotion works. Meanwhile, 30 out of 83 emotions in our initial 113-sample table had only a single data point, making honest train/test splits impossible.",
          tech: "Addressed both extreme label sparsity (113 rows across 83 classes) and ethical UX framing in one unified data-science workflow."
        },
        {
          num: "02",
          title: "Data Engineering — Expanding Rare Classes Without Shifting Hue (HSV Hybrid-C)",
          plain: "Adding random RGB noise turns Crimson into muddy Orange. By locking Hue within ±1–2° and gently varying only brightness and saturation, we expanded single-sample emotions while keeping every color true to its name.",
          tech: "Implemented deterministic HSV Hybrid-C augmentation (augment_singletons.py, 138 LOC), growing 113 → 249 rows with zero remaining singletons and zero cross-emotion RGB collisions."
        },
        {
          num: "03",
          title: "Architecture — Private On-Device Studio + Offline Research Lab",
          plain: "Personal drawings stay 100% on the user's device for instant, private reflection, while heavy statistical comparisons and deployment drills run in dedicated Python and Node research tracks.",
          tech: "Clean separation between Swift native K-Means/3-NN inference, Python 30-run evaluation (931 LOC), and simulated Canary observability.",
          diagram: `[Freehand Drawing (PencilKit)] ──▶ [Foreground Stroke Isolation]
        │
        ▼
[Native Swift K-Means (k≤3) Palette] ──▶ [3-NN Search in 249-Sample RGB Cube]
        │
        ▼
[10-Family Affinity Weighting (1.0 / 0.65)] ──▶ [Exhibition Card & 3D Trace]`
        },
        {
          num: "04",
          title: "Implementation — Reading Brushstrokes, Not Blank Canvas",
          plain: "Averaging an entire page mistakes white paper margins for pale emotion. We benchmarked three foreground isolation algorithms so only intentional brushstrokes enter the palette.",
          tech: "Compared Saliency, corner-background masking, and GrabCut in research_compare_extraction.py (385 LOC), pairing foreground extraction with dependency-free Swift K-Means."
        },
        {
          num: "05",
          title: "Statistical Integrity — Why We Refused to Ship a Higher-Scoring Model",
          plain: "Across 30 repeated holdout runs, RandomForest beat KNN by +4.42%p. Instead of celebrating the higher number, we recognized that sibling HSV-augmented samples split across train and test sets gave tree boundaries an unfair hint — so we kept the simpler, transparent KNN model.",
          tech: "Prioritized sample independence over headline metrics — directly practicing ‘Evidence over Hype’ and ‘Understanding over Judgment.’",
          table: {
            headers: ["30-Run Holdout Metric", "Baseline KNN (Kept)", "RandomForest (Withheld)", "Decision Rationale"],
            rows: [
              ["Mean Accuracy", "38.77%", "43.19% (±6.32%)", "[Python Measured] +4.42%p nominal gain"],
              ["Weighted F1", "34.72%", "41.71% (±6.15%)", "[Python Measured] Cleared 3%p margin"],
              ["Production Decision", "Retained in App", "Replacement Held", "Non-independence of HSV sibling variants"]
            ]
          }
        },
        {
          num: "06",
          title: "Insight — Grouping 83 Nuances into 10 Harmonic Families",
          plain: "Grouping 83 fine-grained words into 10 broader emotional families (Warmth, Calm, Vitality, Tension…) ensures subtle brush shifts produce coherent, thoughtful gallery notes.",
          tech: "Family-weighted scoring (1.0 intra-family, 0.65 cross-family) stabilizes fine-grained nearest-neighbor lookup on small curated corpora."
        }
      ]
    }
  },
  {
    slug: "rival",
    order: "03",
    tracks: ["game", "ai", "ios"],
    appStoreUrl: "https://apps.apple.com/us/app/rival-boxing/id6799909429",
    repoUrl: "",
    heroImg: "assets/studio/rival-studio.webp",
    heroFallback: "assets/studio/rival-studio.jpg",
    ko: {
      name: "RIVAL",
      domain: "적응형 3D 복싱 게임 · 플레이어 습관 거울",
      status: "App Store 정식 출시 (v1.3 · id6799909429)",
      lens: "EXPERIENCE OVER DEFINITION · 내 무의식적 버릇과 마주하는 링",
      hook: "적의 체력만 부당하게 높이는 대신, 내가 무심코 반복한 펀치와 회피 습관을 다음 라운드에 받아치는 ‘나만의 라이벌’과 마주합니다.",
      summary: "처음에는 내가 게임을 공략하지만, 라운드가 거듭될수록 RIVAL이 내 버릇을 읽고 반격합니다. 실전 경기에서는 숫자를 숨겨 호흡과 거리 감각에 몰입하게 하고, 체육관에서는 모든 피해량과 판정을 열어 스스로 전략을 다듬게 설계했습니다.",
      metrics: [
        "3단계 진화 완주: C++ Q-Learning → Python 17-액션 RL → Swift 6 네이티브(24.3k LOC)",
        "습관 기억 엔진: 최근 32샘플 · 0.94 지수 감쇠 · 라운드 종료 시점 동결 스냅샷",
        "263개 단위/전투 규칙 테스트 통과 · 시각 관절과 타격 판정 단일 수식 공유"
      ],
      specs: [
        { dt: "출시 버전", dd: "App Store v1.3 (Build 7)", tag: "[글로벌 정식 출시 · StoreKit 2]" },
        { dt: "코드 및 검증", dd: "Swift 6 · 24.3k LOC / 263 Tests", tag: "[결정론적 전투 · 시드 고정 재현]" },
        { dt: "습관 기억 수식", dd: "32 Samples · 0.94 Decay", tag: "[가중치 0.50–1.20 클램프]" },
        { dt: "관절 · 판정 일치", dd: "TwoBoneLimb 단일 IK 공유", tag: "[눈에 보이는 글러브 = 실제 히트박스]" }
      ],
      heroCaptionLeft: "RIVAL — 실전의 체감(링)과 객관적 수치 실험(체육관)을 분리한 적응형 3D 복싱",
      heroCaptionRight: "Swift 6 + SceneKit + 결정론적 HabitMemory 카운터 엔진",
      steps: [
        {
          num: "01",
          title: "문제 정의 — 왜 ‘체력만 높은 보스’는 금방 질리는가",
          plain: "보통 격투 게임은 단계가 올라갈수록 적의 공격력과 체력만 부풀립니다. 그러면 플레이어는 억울함을 느끼거나 똑같은 필승 콤보만 기계적으로 연타하게 됩니다. RIVAL은 ‘내가 자주 쓰는 버릇을 상대가 눈치채고 받아친다면 어떨까?’에서 출발했습니다.",
          tech: "모바일 온디바이스 환경에서 불투명한 신경망 학습 없이도 매 라운드 플레이어의 고유한 전술 편향을 정확히 포착하고 공정하게 반격하는 적응형 전투 시스템을 설계했습니다."
        },
        {
          num: "02",
          title: "작동 원리 — 블랙박스 신경망 대신 ‘라운드 동결 습관 기억’을 택한 이유",
          plain: "C++과 Python으로 실제 강화학습(Q-Learning)을 먼저 만들어 봤지만, 라운드 도중에 AI가 실시간으로 변덕스럽게 바뀌면 플레이어는 ‘학습한다’고 느끼기보다 ‘랜덤하다’고 느낍니다. 그래서 한 라운드 동안은 패턴을 고정하고, 라운드가 끝날 때만 최근 32번의 행동을 0.94 비율로 압축해 다음 라운드 전술에 반영했습니다.",
          tech: "HabitMemory + RivalAttackMemory 구조로 최근 32개 입력에 0.94 지수 감쇠를 적용하고 카운터 가중치를 [0.50, 1.20] 구간으로 클램프합니다. 자체 결정론적 난수기(RivalRandom)로 어떤 경기든 동일 시드로 100% 재현·테스트할 수 있습니다."
        },
        {
          num: "03",
          title: "아키텍처 & 정보 철학 — ‘실전은 체감, 체육관은 수치’",
          plain: "링 위에서 싸우는 도중에 복잡한 확률표를 띄우면 복싱의 긴장감이 깨집니다. 그래서 실전에서는 오직 상대의 어깨 움직임과 호흡만으로 읽게 하고, 체육관(연습장)에서는 스태미나 소모 없이 모든 조합의 피해량 수치를 실험하며 스스로 깨우치게 분리했습니다.",
          tech: "전투 규칙 코어(순수 값 타입 상태 머신)와 SceneKit 3D 뷰어를 완전히 분리해 그래픽 없이도 263개 전투·적응 시나리오가 수 밀리초 내에 자동 검증됩니다.",
          diagram: `[플레이어 입력 (Jab / Cross × Guard / L·R Duck = 8종 공격)]
        │
        ▼
[전투 판정 코어 & TwoBoneLimb.solve (시각 글러브 위치 == 히트박스 완전 일치)]
        │
        ▼ (라운드 중에는 AI 가중치 동결 — 공정한 수싸움 보장)
[라운드 종료 → HabitMemory (32샘플 · 0.94 감쇠) 갱신 → 다음 라운드 카운터 재조정]`
        },
        {
          num: "04",
          title: "핵심 구현 — 눈으로 본 주먹 위치와 실제 맞는 위치의 100% 일치",
          plain: "3D 격투 게임에서 가장 불쾌한 순간은 ‘분명히 피했는데 맞았다’고 느낄 때입니다. RIVAL은 화면에 그려지는 팔 관절 각도 계산식을 타격 판정 상자가 그대로 공유해, 눈에 보이는 글러브 궤적과 실제 판정이 1mm도 어긋나지 않습니다.",
          tech: "TwoBoneLimb.solve 2본 역운동학(IK) 해석해를 렌더링 노드와 충돌 구체가 단일 소스로 호출하며, 유료 전환 시 기존 무료 이용자(빌드 1–4)를 자동 보호하는 StoreKit 2 영구 해금 검증까지 구현했습니다."
        },
        {
          num: "05",
          title: "설계 진화 — 패배가 ‘이중 처벌’이 되지 않도록 다듬은 적응 정책",
          plain: "초기에는 진 판의 실수까지 보스가 학습해 다음 판이 더 절망스러워지거나, 반대로 승리 조건에만 묶여 적응 체감이 늦어지는 문제가 있었습니다. 플레이 테스트를 거치며 라운드 중 변칙 학습은 금지하되 완료된 라운드의 습관 흐름이 자연스럽게 이어지도록 정책을 정교화했습니다.",
          tech: "9월 초기 승리 한정 스냅샷에서 10월 완료 라운드 통합 스냅샷 + 라운드 내 동결 불변식(Intra-round Freeze Invariant)으로 발전시키며 24개 자동화 스크립트와 4K 60fps 캡처 파이프라인으로 타격 프레임을 검증했습니다."
        }
      ]
    },
    en: {
      name: "RIVAL",
      domain: "Habit-Adaptive 3D Boxing · Behavioral Mirror",
      status: "Live on the App Store (v1.3 · id6799909429)",
      lens: "EXPERIENCE OVER DEFINITION · FACING YOUR OWN HABITS",
      hook: "Instead of inflating enemy health bars, RIVAL remembers the punches and dodges you unconsciously repeat — returning next round as a rival shaped by you.",
      summary: "In Round 1 you figure out the game; by Round 3 the rival figures out you. During a live bout numbers stay hidden so you read posture and rhythm by feel; inside the gym every damage and stamina figure opens up for deliberate experimentation.",
      metrics: [
        "3-Generation Arc: C++ Q-Learning → Python 17-Action RL → Swift 6 Native (24.3k LOC)",
        "HabitMemory Engine: 32-sample window · 0.94 exponential decay · round-frozen snapshots",
        "263 Automated Tests · Shared TwoBoneLimb IK for zero visual/hitbox desync"
      ],
      specs: [
        { dt: "App Store Build", dd: "v1.3 (Build 7 Live)", tag: "[StoreKit 2 Legacy Grandfathering]" },
        { dt: "Code & Verification", dd: "Swift 6 · 24.3k LOC / 263 Tests", tag: "[Deterministic Seed Replay]" },
        { dt: "Adaptation Math", dd: "32 Samples · 0.94 Decay", tag: "[Clamped 0.50–1.20 Counter Weights]" },
        { dt: "Hit Precision", dd: "Shared TwoBoneLimb IK", tag: "[Visual Glove == Physical Hitbox]" }
      ],
      heroCaptionLeft: "RIVAL — Separating ring sensation (live bout) from objective numbers (gym lab)",
      heroCaptionRight: "Swift 6 + SceneKit + Deterministic HabitMemory Counter Architecture",
      steps: [
        {
          num: "01",
          title: "Problem Definition — Why Inflated Boss Stats Feel Unfair",
          plain: "Most fighting games raise difficulty by turning enemies into damage sponges, rewarding button mashing over thought. RIVAL asks: what if the opponent stayed bound by the exact same rules, but quietly learned your favorite habits?",
          tech: "Designed an explainable, deterministic on-device adaptation loop that creates palpable counter-play without opaque neural black boxes."
        },
        {
          num: "02",
          title: "How It Works — Why Round-Frozen Decay Beat Online Reinforcement Learning",
          plain: "After prototyping tabular Q-learning in C++ and Python, we found that an AI shifting mid-round feels random rather than intelligent. Freezing weights during live combat and updating a 0.94-decayed 32-sample memory strictly between rounds lets players genuinely feel read.",
          tech: "HabitMemory + RivalAttackMemory compute exponentially decayed action frequencies clamped to [0.50, 1.20], driven by deterministic RivalRandom seeds."
        },
        {
          num: "03",
          title: "Architecture — Feel in the Ring, Numbers in the Gym",
          plain: "Showing probability HUDs mid-fight ruins boxing tension. Live matches rely purely on body language and timing, while the Gym removes stamina penalties and reveals exact numbers for safe discovery.",
          tech: "Pure value-type combat core decoupled from SceneKit rendering, enabling 263 fast headless unit tests.",
          diagram: `[Player Input (Jab / Cross × Guard / L·R Duck = 8 Strikes)]
        │
        ▼
[Combat Core & TwoBoneLimb.solve (Visual Mesh == Hitbox Sphere)]
        │
        ▼ (Weights Frozen Mid-Round for Fair Mind-Games)
[Round End → HabitMemory (32-Sample · 0.94 Decay) → Next-Round Counter Shift]`
        },
        {
          num: "04",
          title: "Core Implementation — Zero Ghost Hits via Shared Analytical IK",
          plain: "Nothing breaks trust faster than dodging a punch visually and still taking damage. Both the 3D arm mesh and collision sphere call the exact same analytical two-bone IK solver.",
          tech: "TwoBoneLimb.solve guarantees frame-accurate parity between rendered gloves and hit detection, paired with StoreKit 2 build-number verification to grandfather early free adopters (Builds 1–4)."
        },
        {
          num: "05",
          title: "Policy Evolution — Fair Adaptation Without Double Punishment",
          plain: "Refined inter-round memory rules across playtests so adaptation challenges repetitive habits without making recovery from a loss feel impossible.",
          tech: "Evolved from win-only commits to completed-round snapshots under a strict no-intra-round-mutation invariant."
        }
      ]
    }
  },
  {
    slug: "project-null",
    order: "04",
    tracks: ["game", "ios"],
    appStoreUrl: "https://apps.apple.com/app/id6837462134",
    repoUrl: "https://github.com/acertainromance401/ACTION_GAME",
    heroImg: "assets/studio/project-null-studio.webp",
    heroFallback: "assets/studio/project-null-studio.jpg",
    ko: {
      name: "Project: NULL",
      domain: "순수 Metal 3D ASCII 액션 · 커스텀 렌더링 엔진",
      status: "App Store 정식 출시 (id6837462134)",
      lens: "TECHNOLOGY AS A MEDIUM · 상용 엔진 없이 깎아낸 전투의 감각",
      hook: "차가운 문자(ASCII)들로만 이루어진 어둠 속에서도 칼날의 궤적과 회피의 긴장이 손끝에 묵직하게 전해지도록, 상용 엔진 없이 35개의 GPU 셰이더를 직접 썼습니다.",
      summary: "Unity나 Unreal을 쓰면 빠르게 캐릭터를 띄울 수 있지만, 빛의 밝기가 실시간으로 문자 밀도로 치환되는 독특한 시각 질감과 타격 순간의 미세한 호흡까지 온전히 통제하기 위해 순수 Swift와 Apple Metal만으로 7단계 렌더링 파이프라인을 구축했습니다.",
      metrics: [
        "상용 게임 엔진 의존도 0% · 순수 Metal 셰이더 35개(1,755 LOC) 자체 구현",
        "타격 순간 크래시 해결: 메인 스레드 콜스택 ~1,052.7KB → ~316.5KB (-70.0%)",
        "28관절 절차적 전신 IK 및 물리 망토 · 233개 자동화 테스트 통과"
      ],
      specs: [
        { dt: "렌더링 엔진", dd: "Pure Metal · 35 Shaders", tag: "[상용 엔진 0% · 7-Pass 파이프라인]" },
        { dt: "콜스택 다이어트", dd: "1,052.7KB → 316.5KB (-70%)", tag: "[xcrun objdump -d 바이너리 실측]" },
        { dt: "Playfield 구조체", dd: "6,892B → 1,380B", tag: "[복사 명령어 5,481 → 618회 감소]" },
        { dt: "캐릭터 · 검증", dd: "28관절 IK · 233 Tests", tag: "[App Store 정식 출시]" }
      ],
      heroCaptionLeft: "Project: NULL — 3D 입체 조명과 그림자를 실시간 문자(ASCII) 밀도로 변환하는 액션 아레나",
      heroCaptionRight: "Pure Swift 5 + Apple Metal (Rendering.metal 1,755 LOC · 35 GPU Shaders)",
      steps: [
        {
          num: "01",
          title: "문제 정의 — 왜 평면 글자가 아니라 ‘진짜 3D 조명 위의 문자’인가",
          plain: "화면에 단순히 초록색 글자를 얹는 필터만으로는 칼을 휘두를 때의 거리감과 무게감이 느껴지지 않습니다. 실제 3D 공간의 그림자와 빛 번짐을 먼저 정교하게 계산한 뒤, 그 빛의 강도를 문자 하나하나의 밀도로 바꾸어야 살아 숨 쉬는 공간감이 태어납니다.",
          tech: "iOS 모바일 GPU 위에서 외부 게임 엔진 없이 실시간 3D 그림자·스카이·블룸·문자 아틀라스 후처리를 통합 구동하는 독자 렌더러를 설계했습니다."
        },
        {
          num: "02",
          title: "작동 원리 — 한 장의 화면이 완성되기까지 거치는 7단계 빛의 공정",
          plain: "매 순간 화면이 그려질 때마다 ① 그림자를 찍고, ② 하늘과 바닥을 깔고, ③ 28개 관절로 움직이는 캐릭터와 망토를 올리고, ④ 칼날의 빛 번짐(Bloom)을 더한 뒤, 마지막에 ⑤ 밝기에 맞는 ASCII 문자로 직조해 냅니다.",
          tech: "Rendering.metal(1,755 LOC) 내 Compute 2개, Vertex 13개, Fragment 20개 등 총 35개 GPU 셰이더가 7단계 멀티패스 파이프라인으로 맞물립니다.",
          diagram: `[Pass 1: Shadow Depth] ──▶ [Pass 2: Sky & Arena Grid] ──▶ [Pass 3: 3D Lit Skinned/IK Meshes]
        │
        ▼
[Pass 4–5: Dual-Threshold Bloom] ──▶ [Pass 6: HDR Composite] ──▶ [Pass 7: ASCII Glyph Post]`
        },
        {
          num: "03",
          title: "결정적 문제 해결 — 칼이 적에게 닿는 순간 앱이 꺼지던 미스터리 추적",
          plain: "개발 막바지에 공격이 적에게 명중하는 바로 그 찰나에 앱이 이유 없이 강제 종료되었습니다. 기계어 명령어를 한 줄씩 해부해 보니, 게임판 전체 정보(약 6.9KB짜리 큰 가방)를 함수가 부를 때마다 통째로 복사해서 넘기느라 아이폰 메인 통로의 안전 한도(1MB)를 아슬아슬하게 넘기고 있었습니다.",
          tech: "xcrun objdump -d로 컴파일된 ARM64 어셈블리 스택 프레임을 직접 역추적했습니다. 타격 경로 콜체인 합계가 ~1,052.7KB로 iOS 메인 스레드 스택 한도(1,024KB)를 약 29KB 초과(Stack Overflow)하고 있음을 바이너리 수치로 증명했습니다.",
          table: {
            headers: ["바이너리 계측 항목 (objdump -d)", "최적화 전 (크래시)", "최적화 후 (해결)", "개선 효과"],
            rows: [
              ["타격 경로 최대 콜스택 합계", "~1,052.7 KB", "~316.5 KB", "-70.0% (3.3배 감소, [바이너리 실측])"],
              ["1MB 메인 스레드 여유 공간", "-29 KB (초과 강제종료)", "+707 KB (안전 여유)", "타격 시 크래시 완전 해결"],
              ["Playfield 값 타입 크기", "6,892 Bytes", "1,380 Bytes", "힙 간접 참조(Box) 분리"],
              ["함수 간 메모리 복사 명령어", "5,481회", "618회", "불필요한 암묵적 값 복사 제거"]
            ]
          }
        },
        {
          num: "04",
          title: "감각의 디테일 — 발이 땅에서 미끄러지지 않는 28관절 움직임",
          plain: "올려베기 뒤에는 내려베기가 이어지고, 올려베기에 쓰러진 적은 등 뒤로 넘어지며 내려베기에 쓰러진 적은 앞으로 무너집니다. 입력과 물리 반응의 인과관계가 정확해야 플레이어가 전투에 몰입할 수 있기 때문입니다.",
          tech: "28관절 스켈레탈 리깅·발 접지 보정·물리 망토 시뮬레이션과 233개 자동 테스트, 그리고 전체 모듈 의존성을 시각화한 CODE_GRAPH_EXPLORER.html까지 자체 구축했습니다."
        }
      ]
    },
    en: {
      name: "Project: NULL",
      domain: "Pure Metal 3D ASCII Action · Custom Rendering Engine",
      status: "Live on the App Store (id6837462134)",
      lens: "TECHNOLOGY AS A MEDIUM · VISCERAL COMBAT WITHOUT AN ENGINE",
      hook: "To make sword arcs and split-second evasions feel physically weighty inside a world made entirely of ASCII characters, we wrote 35 Metal GPU shaders from scratch with zero game engine.",
      summary: "Dropping a 2D text filter onto a generic engine flattens depth. Built purely in Swift 5 and Apple Metal, Project: NULL computes true 3D shadows, skeletal/procedural motion, and bloom before weaving luminance into crisp ASCII glyphs.",
      metrics: [
        "0% Commercial Game Engine · 35 Custom Metal GPU Shaders (1,755 LOC)",
        "Hit-Frame Crash Solved: Main-thread call stack ~1,052.7KB → ~316.5KB (-70.0%)",
        "28-Joint Procedural IK & Cloth Cape · 233 Automated Tests Passing"
      ],
      specs: [
        { dt: "Graphics Stack", dd: "Pure Metal · 35 Shaders", tag: "[0% Unity/Unreal · 7-Pass Pipeline]" },
        { dt: "Call-Stack Diet", dd: "1,052.7KB → 316.5KB (-70%)", tag: "[xcrun objdump -d Binary Measured]" },
        { dt: "Playfield Struct", dd: "6,892B → 1,380B", tag: "[Copy ops 5,481 → 618]" },
        { dt: "Rigging & Tests", dd: "28-Joint IK · 233 Tests", tag: "[Shipped on the App Store]" }
      ],
      heroCaptionLeft: "Project: NULL — Real-time 3D shadows and bloom woven into high-contrast ASCII combat",
      heroCaptionRight: "Pure Swift 5 + Apple Metal (Rendering.metal 1,755 LOC · 2 Compute / 13 Vertex / 20 Fragment)",
      steps: [
        {
          num: "01",
          title: "Problem Definition — True 3D Spatial Depth Inside Text Characters",
          plain: "Flat green text overlays lose spatial distance the moment combat speeds up. Only by rendering real directional shadows, 3D silhouettes, and weapon glow first can ASCII characters carry genuine physical weight.",
          tech: "Engineered a standalone 7-pass Metal renderer on iOS without Unity, Unreal, or SceneKit."
        },
        {
          num: "02",
          title: "How It Works — Seven GPU Passes Every Frame",
          plain: "Each frame casts shadow maps, draws the arena, animates a 28-joint hooded fighter and cape, extracts blade bloom, composites lighting, and maps luminance onto a crisp character glyph atlas.",
          tech: "35 shaders in Rendering.metal (2 compute, 13 vertex, 20 fragment) orchestrated across 7 render passes.",
          diagram: `[Pass 1: Shadow Depth] ──▶ [Pass 2: Sky & Arena Grid] ──▶ [Pass 3: 3D Lit Skinned/IK Meshes]
        │
        ▼
[Pass 4–5: Dual-Threshold Bloom] ──▶ [Pass 6: HDR Composite] ──▶ [Pass 7: ASCII Glyph Post]`
        },
        {
          num: "03",
          title: "Postmortem — Disassembling ARM64 Binary to Cure a Hit-Frame Crash",
          plain: "Right as a sword strike connected, the app vanished. Disassembling the compiled binary revealed that passing a 6.9 KB arena value struct down nested hit callbacks pushed the iPhone's 1 MB main-thread stack 29 KB over the cliff. Indirect boxing cut stack usage by 70%.",
          tech: "Verified directly via xcrun objdump -d stack-sub instruction auditing across the combat call chain.",
          table: {
            headers: ["Binary Audit Metric (objdump -d)", "Before (Crash)", "After (Shipped)", "Impact"],
            rows: [
              ["Peak Hit Call-Chain Stack", "~1,052.7 KB", "~316.5 KB", "-70.0% (3.3× smaller, [Binary Measured])"],
              ["1 MB Main-Thread Headroom", "-29 KB (Overflow)", "+707 KB Safe Margin", "Zero hit-frame crashes"],
              ["Playfield Struct Footprint", "6,892 Bytes", "1,380 Bytes", "Cold sub-state boxed on heap"],
              ["Implicit Copy Instructions", "5,481 ops", "618 ops", "-88.7% copy overhead"]
            ]
          }
        },
        {
          num: "04",
          title: "Sensory Craft — Directional Cuts and Grounded Footwork",
          plain: "Rising slashes knock enemies backward; falling slashes collapse them forward. Every strike and reaction preserves physical cause and effect.",
          tech: "28-joint rigging, grounded foot placement, cape simulation, and 233 automated tests."
        }
      ]
    }
  },
  {
    slug: "stack112",
    order: "05",
    tracks: ["ai", "ios"],
    appStoreUrl: "https://apps.apple.com/app/id6768943423",
    repoUrl: "",
    heroImg: "assets/studio/stack112-studio.webp",
    heroFallback: "assets/studio/stack112-studio.jpg",
    ko: {
      name: "STACK112",
      domain: "온디바이스 판례 학습 · 하이브리드 RAG 시스템",
      status: "App Store 정식 출시 (id6768943423) · 학사 졸업논문",
      lens: "OUT → IN · 대법원 판례 → 원문 근거 학습 번역",
      hook: "길고 낯선 법원 판례 앞에서 막막한 수험생을 위해, 외부 서버 전송 없이 아이폰 안에서 정확한 조문과 원문 위치를 대조하며 학습하도록 번역합니다.",
      summary: "작은 스마트폰용 1B AI에게 판례 요약을 전적으로 맡기면 ‘소극(불가)’을 ‘변경 가능’으로 뒤집거나 판결 주문을 누락합니다. UX 폴백과 분리된 평가 경로와 SummaryEvidencePlanner를 통해 입력 근거(주문 3/3)와 1B 생성 한계(출력 0/3)를 정량 분리 규명하고, 근거 감사·규칙 폴백으로 안전한 학습 흐름을 출시했습니다.",
      metrics: [
        "입력 근거 주문 3/3 확보 (포함률 16.7%→50.0%) · 1B 원시 출력 0/3 및 부정 반전 병목 분리 규명",
        "36회 검색 대조: BM25 웜 0.023–0.062s vs 하이브리드 0.545–0.840s · 회귀 36/36 통과",
        "온디바이스 LLM KV 캐시 버퍼: 258 MiB → ~80 MiB (-69%) · 외부 데이터 미수집"
      ],
      specs: [
        { dt: "출시 · 연구", dd: "App Store 출시 · 논문", tag: "[경찰 시험 판례 학습 · 완전 오프라인]" },
        { dt: "검색 지연 (36회)", dd: "0.023s vs 0.545s+", tag: "[BM25 vs Hybrid RRF 실측]" },
        { dt: "입력 vs 1B 출력", dd: "입력 3/3 · 출력 0/3", tag: "[SummaryEvidencePlanner 병목 분리 실측]" },
        { dt: "KV 캐시 · 보안", dd: "258 → ~80 MiB (-69%)", tag: "[SHA-256 검증 · 외부 전송 0]" }
      ],
      heroCaptionLeft: "STACK112 — 종이 교재 스캔(OCR)부터 판례 검색·원문 근거 대조·함정 OX 복습까지 하나로 이은 학습 번역",
      heroCaptionRight: "SwiftUI + SQLite FTS5(BM25) + E5 Dense Embedding + llama.cpp (Llama 3.2 1B Q4)",
      steps: [
        {
          num: "01",
          title: "문제 정의 — 독서실·지하철에서도 믿고 쓸 수 있는 판례 도우미",
          plain: "수험생이 찍은 교재 사진과 오답 기록을 클라우드 서버로 보내면 요금과 개인정보 부담이 생기고 통신이 불안정할 때 멈춥니다. 반대로 스마트폰 안에 들어가는 작은 AI(10억 파라미터)는 긴 법률 문장을 읽으면 ‘할 수 없다(소극)’를 ‘할 수 있다’로 뒤집거나 결론을 누락하는 치명적인 약점이 있었습니다.",
          tech: "초기 FastAPI·PostgreSQL(pgvector) 경로를 검토한 뒤 ADR 0001로 외부 API 비용 0원·완전 오프라인 온디바이스 구조로 전환하고, 법률 도메인에서 절대 타협할 수 없는 ‘원문 근거 추적과 실패 분리 검증’ 시스템을 구축했습니다."
        },
        {
          num: "02",
          title: "작동 원리 — AI 원리(Transformer)를 밑바닥부터 이해하고 쓴 최적화",
          plain: "라이브러리만 가져다 쓰지 않고, 앞서 직접 135줄짜리 Python과 214줄짜리 C++ 코드로 트랜스포머(Attention) 모델을 밑바닥부터 구현해 본 경험을 바탕으로 스마트폰 메모리 병목을 정확히 줄였습니다.",
          tech: "Llama 3.2 1B Q4_K_M 구동 시 모델 가중치 외에 대화 길이에 비례해 커지는 KV 캐시가 발열과 메모리의 주원인임을 계산해, 컨텍스트·배치를 조정함으로써 KV 버퍼를 258 MiB에서 약 80 MiB(-69%)로 줄였습니다.",
          bullets: [
            "유사도 점수 밀집 현상 규명: Python(pandas)으로 127개 질의-청크 코사인 분포를 분석해 비관련 문서까지 0.7503–0.8861에 밀집해 단순 ‘0.30 임계값’이 무력화됨과 양방향 E5 순위 역전을 규명하고 비인과 평균 풀링으로 수정",
            "법률 고유어(‘위법성조각사유’, 사건번호 등)에서는 키워드 검색(BM25)이 압도적으로 빠르고(0.023s) 정확하며, 일상어 질문에서는 E5 의미 검색과 RRF 순위 융합으로 보완"
          ]
        },
        {
          num: "03",
          title: "시스템 아키텍처 — UX 보호와 원시 모델 평가를 분리한 근거 추적 파이프라인",
          plain: "작은 AI에게 판례 전문을 통째로 던져주며 자유 요약을 맡기는 대신, 결정론적 근거 선별기(SummaryEvidencePlanner)로 법리·사실·판단·주문(결론)의 완결 문장과 앞 문맥을 복원하고 UTF-16 원문 위치를 연결했습니다. 동시에 앱의 규칙 복구(폴백) 경로와 연구용 평가 경로를 분리해 1B 모델의 진짜 실패를 숨기지 않고 계측했습니다.",
          tech: "Vision OCR → JudgmentParser(판시사항·판결요지·주문) → 320자 문장 경계 청킹 → BM25 + E5 RRF 하이브리드 검색 → SummaryEvidencePlanner & RAGGrounding → 서비스 규칙 폴백 / 연구 원시 평가 이중 경로로 설계했습니다.",
          diagram: `[교재 촬영 OCR / 판결문 파싱] ──▶ [320자 문장 청킹 + BM25(0.023s) · E5 RRF 결합]
        │
        ▼
[SummaryEvidencePlanner: 법리·사실·판단·주문(입력 3/3) 완결 문장 및 앞 문맥 복원]
        │
        ├─▶ [연구 평가 경로: 폴백 차단 → 1B 원시 출력·부정 반전·주문 누락(0/3) 정량 진단]
        └─▶ [서비스 UX 경로: RAGGrounding 검증 + 규칙 폴백 방어 ──▶ 함정 OX · 오답 복습]`
        },
        {
          num: "04",
          title: "대조 실험 및 졸업논문 진단 — 추측 대신 숫자로 분리한 ‘검색 vs 1B 생성’ 병목",
          plain: "총 36회 검색 분해 실험과 장문 요약·문맥 보존 실험을 수행한 결과, 입력 단계에 판결 결론(주문)을 3건 모두 정확히 넣어줘도(3/3) 1B 원시 생성 출력에서는 주문 보존이 0/3에 그치고 ‘소극’을 ‘변경 가능’으로 뒤집는 부정 반전과 동일 프롬프트 변동이 발생함을 입증했습니다. 즉, 원인이 검색 부족이 아니라 1B 생성기 용량 한계에 있음을 분리 진단하고 운영 앱의 규칙 폴백 근거를 확립했습니다.",
          tech: "iOS 52건 XCTest · Python 7종 · 회귀 36/36 통과로 구현을 검증했으며, 시뮬레이터 탐색적 파일럿과 실기기 에너지 실측 경계를 엄격히 구분해 보고했습니다.",
          table: {
            headers: ["검증 영역", "비교 대상 / 개선 전", "적용 구조 / 실측 진단", "측정 출처 및 구분"],
            rows: [
              ["검색 응답 지연 (36회)", "Hybrid 0.545–0.840 s", "BM25 단독 웜 0.023–0.062 s", "[시뮬레이터 벤치마크 실측]"],
              ["입력 근거 · 주문 확보", "기존 제한 16.7% (주문 누락)", "입력 핵심 50.0% · 주문 3/3 확보", "[SummaryEvidencePlanner 입력 실측]"],
              ["1B 원시 생성 출력", "인용 형식 0/9 · 부정 반전 포착", "출력 주문 0/3 (생성 병목 분리 입증)", "[폴백 차단 평가 실측 · 운영은 폴백 방어]"],
              ["KV 캐시 메모리", "258 MiB", "~80 MiB (-69%)", "[런타임 버퍼 계산 실측 · SHA-256 검증]"]
            ]
          }
        }
      ]
    },
    en: {
      name: "STACK112",
      domain: "On-Device Legal Precedent Learning · Hybrid RAG",
      status: "Live on the App Store (id6768943423) · B.S. Thesis",
      lens: "OUT → IN · COURT PRECEDENTS → GROUNDED STUDY",
      hook: "Dense court precedents overwhelm exam takers — yet tiny mobile LLMs flip legal polarity or omit rulings. STACK112 anchors every snippet to UTF-16 source spans offline.",
      summary: "Built for offline Korean court precedent study with zero cloud fees or data leaks. By isolating an unassisted research path from UX fallback guards, our thesis proved that SummaryEvidencePlanner secures 3/3 input rulings (16.7%→50.0% core coverage) while pinpointing raw 1B generation drift (0/3 output verdicts & polarity flips).",
      metrics: [
        "Input vs Output Isolated: 3/3 input rulings secured (50.0% core) vs raw 1B output 0/3 & polarity flip diagnosed",
        "36-Run Retrieval Ablation: BM25 warm 0.023–0.062s vs Hybrid 0.545–0.840s · 36/36 regression tests",
        "On-Device Llama 3.2 1B Q4 KV Cache: 258 MiB → ~80 MiB (-69%) · Zero external data transmission"
      ],
      specs: [
        { dt: "Release & Study", dd: "App Store · B.S. Thesis", tag: "[100% Offline Precedent Study]" },
        { dt: "Search Latency", dd: "0.023s vs 0.545s+", tag: "[36-Run BM25 vs Hybrid Measured]" },
        { dt: "Input vs 1B Output", dd: "Input 3/3 · Output 0/3", tag: "[Generator Bottleneck Isolated]" },
        { dt: "KV Cache & Trust", dd: "258 → ~80 MiB (-69%)", tag: "[SHA-256 Verified · Zero Upload]" }
      ],
      heroCaptionLeft: "STACK112 — Connecting OCR scan, hybrid retrieval, UTF-16 source tracing, and trap-pattern OX review",
      heroCaptionRight: "SwiftUI + SQLite FTS5 (BM25) + E5 Dense Vectors + llama.cpp (1B Q4_K_M)",
      steps: [
        {
          num: "01",
          title: "Problem Definition — Offline Legal Study Without Hidden Distortion",
          plain: "Uploading study notes to cloud APIs creates cost and privacy risk — yet unguarded 1B mobile LLMs can flip a court's negative holding ('cannot modify') into the exact opposite ('may modify') or silently drop final verdicts.",
          tech: "After prototyping FastAPI + PostgreSQL/pgvector, pivoted via ADR 0001 to a zero-server on-device RAG architecture guaranteeing privacy, SHA-256 model integrity, and source traceability."
        },
        {
          num: "02",
          title: "How It Works — First-Principles Transformer & Embedding Analysis",
          plain: "Drawing on our own from-scratch 135-line Python and 214-line C++ Transformer implementations, we cut KV memory bloat by 69% and diagnosed dense-embedding clustering.",
          tech: "Analyzed 127 precedent cosine scores with Python (pandas), proving non-relevant chunks clustered in [0.7503, 0.8861] (defeating naive 0.30 cutoffs) and fixing bidirectional E5 mean pooling."
        },
        {
          num: "03",
          title: "Architecture — Separating UX Safety from Raw Model Evaluation",
          plain: "A deterministic planner restores complete issue, reasoning, and verdict sentences with UTF-16 source anchors, while an isolated evaluation path measures raw 1B outputs without letting UX fallbacks mask failures.",
          tech: "Vision OCR → JudgmentParser → 320-char sentence chunking → BM25 + E5 RRF Hybrid Search → SummaryEvidencePlanner & RAGGrounding → dual UX fallback / raw research paths.",
          diagram: `[OCR Scan / Ruling Parser] ──▶ [320-char Chunking + BM25 (0.023s) · E5 RRF Fusion]
        │
        ▼
[SummaryEvidencePlanner: Complete Issue · Holding · Disposition (3/3 at Input)]
        │
        ├─▶ [Research Path: No Fallback → Isolates 1B Output 0/3 & Polarity Reversal]
        └─▶ [Production UX: RAGGrounding + Rule Fallback ──▶ Trap OX & Weak Review]`
        },
        {
          num: "04",
          title: "Thesis Evidence — Isolating Retrieval vs 1B Generator Bottlenecks",
          plain: "Even when all 3/3 court dispositions were verified present in the model input (core retention 16.7%→50.0%), raw 1B output still retained 0/3 verdicts and exhibited polarity reversal — proving the bottleneck sits in the 1B generator rather than retrieval.",
          tech: "Verified by 52 iOS XCTests, 7 Python regression suites, and 36/36 end-to-end checks; simulator pilot observations are kept strictly separate from physical-device claims.",
          table: {
            headers: ["Evaluation Dimension", "Baseline / Before", "Engineered System / Diagnosis", "Verification Boundary"],
            rows: [
              ["Retrieval Latency (36 runs)", "Hybrid 0.545–0.840 s", "BM25 Warm 0.023–0.062 s", "[Simulator Benchmark Measured]"],
              ["Input Evidence & Verdicts", "Capped 16.7% (verdicts dropped)", "50.0% core · 3/3 verdicts at input", "[SummaryEvidencePlanner Input]"],
              ["Raw 1B Generated Output", "0/9 citations · polarity flip caught", "0/3 output verdicts (bottleneck isolated)", "[No-Fallback Research Path]"],
              ["KV Cache Buffer", "258 MiB", "~80 MiB (-69%)", "[Measured Buffer · SHA-256 Checked]"]
            ]
          }
        }
      ]
    }
  },
  {
    slug: "design-agent",
    order: "06",
    tracks: ["ai", "ios", "game"],
    appStoreUrl: "",
    npmUrl: "https://www.npmjs.com/package/@acertainromance401/design-mcp",
    repoUrl: "https://github.com/acertainromance401/DESIGN",
    heroImg: "assets/studio/design-agent-studio.webp",
    heroFallback: "assets/studio/design-agent-studio.jpg",
    ko: {
      name: "DESIGN Agent",
      domain: "폐루프 개인 맞춤 디자인 AI 에이전트 · 플러그인 & CLI/TUI",
      status: "Agent Plugin v1.0 · npm @acertainromance401/design-mcp",
      lens: "MARDYBUM 철학 엔진 · 말 없는 취향의 정량화와 개인화 출력",
      hook: "말로 설명하기 어려운 시각 취향을 8축 비전·양봉 허용 밴드·저비용 초안 보드로 학습해, AI 상투성 대신 개인화된 디자인을 출력합니다.",
      heroCaptionLeft: "실제 DESIGN Agent 8축 허용 밴드 · A/B 스타일 보드 · CLI/MCP 감리 실행 화면",
      heroCaptionRight: "MCP 서버(6도구) · 상시 규칙 · 스킬 2종 · design-critic 감리 서브에이전트",
      metrics: [
        "오프라인 8축 비전(OKLab·현저성·스냅라인·Scanpath) + 목업 ROI 자동 제거",
        "양극단 취향을 평균으로 뭉개지 않는 양봉(Bimodal) 밴드 & 스타일 슬롯 자동 분기",
        "2D 래스터 Scanpath 폐루프 재검증 HTML 보드 · 쌍대 순위 학습 · 자동 코드 감리"
      ],
      specs: [
        { dt: "에이전트 아키텍처", dd: "MCP + Rules + Critic", tag: "6도구 · 스킬 2종 · CLI/TUI 통합" },
        { dt: "비전 정량 추출", dd: "8축 CV + 4계층 그래프", tag: "오프라인 OKLab/Scanpath 결정론 실행" },
        { dt: "개인화 학습기", dd: "Bimodal + Pairwise ML", tag: "의도적 과적합 · 네거티브 경계" },
        { dt: "검증 · 무결성", dd: "15 테스트 스위트", tag: "186 패턴 SHA-256 · 패키지 실요청 검증" }
      ],
      steps: [
        {
          num: "01",
          title: "왜 수동 조회형 MCP에서 폐루프 에이전트로 진화했는가",
          plain: "사람들은 마음에 드는 화면을 보면 단번에 끌리지만, 그 이유를 ‘세련됐다’ 이상의 말로 설명하기 어렵습니다. 반대로 생성형 AI에게 화면을 맡기면 참고 이미지의 결은 무시한 채 매번 3단 균등 카드와 박스 좌측 세로줄 같은 똑같은 상투적 템플릿만 찍어냅니다.",
          tech: "초기 정적 문서 조회형 MCP(v0.4.0)는 호스트 AI가 도구를 건너뛰거나 새 레퍼런스를 실시간 학습하지 못하는 수동적 한계가 있었습니다. 이를 MCP 서버(design-agent-mcp 6도구) + 상시 행동 규칙(AGENTS.md) + 단계별 스킬 2종 + 전용 감리 서브에이전트(design-critic) + 대화형 CLI/TUI가 맞물린 폐루프 에이전트 플러그인(v1.0)으로 재설계했습니다."
        },
        {
          num: "02",
          title: "피처 오염 차단형 오프라인 비전 & 공간 그래프 엔진",
          plain: "참고 이미지 바깥의 흰 목업 테두리가 어두운 화면의 색감 분석을 망치거나, 색감 참고용 컬러칩 이미지가 레이아웃 정렬 기준을 오염시키지 않도록 자료의 성격을 먼저 구분해 정밀 측정합니다.",
          tech: "vision-engine.ts(1,416 LOC)에서 행/열 분산 분석으로 외부 목업 매트를 자동 크롭(detectContentRoi)하고 자료 유형(palette-swatch vs ui-screen)을 분리(role-split-composite)합니다. 외부 API 없이도 OKLab/OKLCH 색채, 유클리드 여백비, 스펙트럼 현저성, 스냅라인, 7차원 서체 기하, 시선 이동 경로(Scanpath) 8축을 결정론적으로 추출합니다."
        },
        {
          num: "03",
          title: "평균의 함정을 깨는 양봉(Bimodal) 밴드 & 스타일 슬롯 자동 분기",
          plain: "무채색 미니멀(8%)과 강렬한 원색(88%)을 둘 다 좋아하는 사람의 취향을 단순 평균 내면, 정작 본인이 제일 싫어하는 어중간한 중간 채도(48%)가 나옵니다. DESIGN Agent는 양극단을 억지로 합치지 않고 두 개의 허용 구간으로 따로 보존합니다.",
          tech: "personalizer.ts에 1D 양봉 간격 탐지(maxGap ≥ 36 & ≥ 58% span)와 베이지안 역분산 정밀도 가중치(의도적 과적합)를 구현했습니다. 기존 슬롯과 RMS 거리 > 34로 분위기가 갈리는 레퍼런스는 덮어쓰지 않고 별도 스타일 슬롯으로 자동 분기합니다.",
          diagram: `[레퍼런스 1..N] ─▶ [목업 ROI 제거 · 자료 역할 분리 · 8축 OKLab/Scanpath 추출]
                         │
                         ▼
   [양봉(Bimodal) 허용 밴드 · 역분산 가중치 · 스타일 슬롯 자동 분기]
                         │
                         ▼
   [2D 래스터 Scanpath 폐루프 재검증 ─▶ 초경량 단일 HTML A/B·슬라이더 보드]
                         │
      (사용자 선택·미세 조정 ─▶ 쌍대 순위 학습: 교차 가중치 + 네거티브 경계)
                         ▼
   [MUST LOCK / FORBIDDEN 명세 컴파일 ─▶ design-critic 사후 코드 감리]`
        },
        {
          num: "04",
          title: "2D 래스터 폐루프 재검증 & 사후 코드 감리 검증",
          plain: "무거운 전체 화면 코드를 짜고 나서 통째로 갈아엎는 낭비를 막기 위해, 초안 후보를 먼저 초경량 HTML 보드로 확인받고 완성 코드까지 자동으로 감리합니다.",
          tech: "board-renderer.ts가 A/B 후보를 200×130 2D 픽셀 래스터로 가상 합성해 자체 비전·Scanpath 엔진에 재통과시켜 1순위 시선 초점을 보정합니다. 구현 후에는 critique_design_implementation과 design-critic이 좌측 강조바·장식 화살표·상투 영문 슬로건·잠긴 취향 토큰 불일치를 자동 검수합니다.",
          table: {
            headers: ["검증 단계", "기존 정적 MCP (v0.4.0)", "폐루프 DESIGN Agent (v1.0)", "확인 근거"],
            rows: [
              ["레퍼런스 처리", "수동 JSON 작성 후 재시작", "즉시 ROI 크롭 · 8축 CV · 역할 분리 기록", "[코드/테스트] design-agent.test.mjs"],
              ["취향 분포 모델", "단일 평균·정적 문서 열람", "양봉(Bimodal) 분리 · 슬롯 분기 · 쌍대 ML", "[코드/테스트] personalizer.ts"],
              ["사전 합의 비용", "본 구현 후 전면 재수정", "2D 래스터 검증 초경량 단일 HTML 보드", "[코드/테스트] board-renderer.ts"],
              ["품질 통제", "주의 문서 선행 전달만 보장", "상시 규칙 + 스킬 + design-critic 자동 감리", "[실행 검증] 15 스위트 · SHA-256"]
            ]
          }
        }
      ]
    },
    en: {
      name: "DESIGN Agent",
      domain: "Closed-Loop Personalized Design AI Agent · Plugin & CLI/TUI",
      status: "Agent Plugin v1.0 · npm @acertainromance401/design-mcp",
      lens: "MARDYBUM PHILOSOPHY ENGINE · QUANTIFYING UNSPOKEN VISUAL TASTE",
      hook: "Quantifies hard-to-articulate visual taste through 8-axis CV, bimodal tolerance bands, and low-cost HTML draft boards — replacing AI clichés with tailored design.",
      heroCaptionLeft: "Live DESIGN Agent 8-Axis Tolerance Band, A/B Style Board & CLI/MCP Critique Workspace",
      heroCaptionRight: "MCP Server (6 Tools) · Persistent Rules · 2 Skills · design-critic Audit Subagent",
      metrics: [
        "Offline 8-axis CV (OKLab · Salience · Snaplines · Scanpath) with automatic mockup ROI stripping",
        "Bimodal tolerance bands & automatic StyleSlot branching prevent average-collapse",
        "2D-raster Scanpath closed-loop HTML board · Pairwise Ranking ML · Automated code critique"
      ],
      specs: [
        { dt: "Agent Architecture", dd: "MCP + Rules + Critic", tag: "6 tools · 2 skills · CLI/TUI" },
        { dt: "Vision Extraction", dd: "8-Axis CV + 4-Layer Graph", tag: "Deterministic offline OKLab/Scanpath" },
        { dt: "Personalization ML", dd: "Bimodal + Pairwise ML", tag: "Intentional overfitting · Negative bounds" },
        { dt: "Verification", dd: "15 Test Suites", tag: "186 SHA-256 patterns · Tarball E2E" }
      ],
      steps: [
        {
          num: "01",
          title: "Why Static MCP Evolved into a Closed-Loop Agent",
          plain: "People know instantly when a design feels right yet struggle to articulate why. Meanwhile, coding AIs routinely ignore reference intent and default to boxed 3-column cards and decorative left accent bars.",
          tech: "Our initial read-only MCP (v0.4.0) couldn't stop host models from skipping tool lookups or learn live from visual references. We upgraded it into an autonomous plugin combining design-agent-mcp (6 tools), persistent AGENTS.md rules, 2 workflow skills, the design-critic subagent, and an interactive CLI/TUI."
        },
        {
          num: "02",
          title: "Contamination-Free Offline CV & Spatial Scene Graph",
          plain: "Outer Dribbble/Pinterest mockup frames shouldn't skew a dark canvas's luminance, and color-swatch images shouldn't pollute layout alignment preferences.",
          tech: "vision-engine.ts (1,416 LOC) strips uniform outer mattes via variance-based ROI detection (detectContentRoi), isolates swatch roles (role-split-composite), and extracts 8 deterministic axes — OKLab/OKLCH color, Euclidean whitespace, spectral salience, snaplines, 7D font geometry, and 3-step Scanpath — even fully offline."
        },
        {
          num: "03",
          title: "Bimodal Tolerance Bands & Automatic StyleSlot Branching",
          plain: "If someone loves both stark monochrome (8%) and electric accents (88%), averaging yields a muddy 48% middle they actually dislike. DESIGN Agent preserves sharp bimodal preferences instead of collapsing them.",
          tech: "personalizer.ts implements a 1D bimodal gap detector (maxGap ≥ 36 & ≥ 58% span), Bayesian inverse-variance precision weights, and automatic StyleSlot branching when incoming references diverge (RMS > 34).",
          diagram: `[1..N References] ─▶ [Mockup ROI Strip · Role Triage · 8-Axis OKLab/Scanpath CV]
                         │
                         ▼
   [Bimodal Tolerance Bands · Precision Weights · Auto StyleSlot Branching]
                         │
                         ▼
   [2D Raster Scanpath Verification ─▶ Single-File HTML A/B & Slider Board]
                         │
     (User Choice / Slider Mutation ─▶ Pairwise Ranking ML + Negative Boundaries)
                         ▼
   [MUST LOCK / FORBIDDEN Prompt Compile ─▶ design-critic Code Implementation Audit]`
        },
        {
          num: "04",
          title: "Closed-Loop 2D Raster Verification & Automated Code Critique",
          plain: "Before spending hours coding a full UI, visitors confirm direction on a lightweight single-file HTML board — and finished code is automatically audited for cliché violations.",
          tech: "board-renderer.ts synthesizes candidate layouts onto a 200×130 pixel raster and feeds them back into the CV Scanpath analyzer to verify first visual focus. critique_design_implementation and design-critic then audit HTML/CSS/TSX/SwiftUI against forbidden patterns and locked taste tokens.",
          table: {
            headers: ["Stage", "Read-Only MCP (v0.4.0)", "Closed-Loop DESIGN Agent (v1.0)", "Evidence"],
            rows: [
              ["Reference Ingestion", "Manual JSON edit + restart", "Live ROI strip · 8-axis CV · Role triage", "[Tested] design-agent.test.mjs"],
              ["Taste Modeling", "Static catalog / single mean", "Bimodal clusters · Slot branch · Pairwise ML", "[Tested] personalizer.ts"],
              ["Draft Alignment", "Rewrite after full build", "2D-raster verified single-file HTML board", "[Tested] board-renderer.ts"],
              ["Quality Gate", "Prepend caution doc only", "Rules + Skills + design-critic code audit", "[Verified] 15 suites · SHA-256"]
            ]
          }
        }
      ]
    }
  }
];

export const LAB_LINEAGE = {
  ko: {
    kicker: "MARDYBUM R&D LAB · ORIGINS TO PRODUCTION",
    titleHtml: "강의실의 수식 한 줄이 <em>실제 제품이 되기까지.</em>",
    lead: "MardyBum의 상용 제품들은 외부 라이브러리를 조립해 갑자기 만들어진 것이 아닙니다. 기초 원리를 직접 코드로 확인한 작은 연구들이 어떻게 실제 출시 제품과 자율 AI 에이전트로 이어졌는지 클릭해 살펴보세요.",
    nodes: [
      {
        id: "design-agent",
        term: "2026 · Agent Plugin v1.0",
        name: "DESIGN Agent — 폐루프 개인 맞춤 디자인 에이전트",
        summary: "단순 조회형 MCP(v0.4.0)에서 진화해, 목업 ROI 제거·8축 OKLab/Scanpath 비전 추출·양봉(Bimodal) 허용 밴드·2D 래스터 재검증 HTML 보드·쌍대 순위 학습·design-critic 감리 서브에이전트를 결합한 스튜디오 핵심 에이전트입니다.",
        codeFact: "TypeScript MCP(6도구) + 규칙/스킬/CLI/TUI · 1,416 LOC 오프라인 비전 엔진 · 186 패턴 SHA-256 · 15 테스트 스위트",
        connectedTo: ["DESIGN Agent", "WEASHION", "Project: NULL"]
      },
      {
        id: "wavy",
        term: "App Store 출시 · 6805607470",
        name: "WAVY (Today's Wave) — 사회의 관심과 개인의 오늘을 잇는 3D 구체",
        summary: "하루 딱 한 번 오늘 내 마음을 스친 단어를 남기면, 전 세계 사람들의 관심사와 함께 오프라인 3D 지구 구체 위에서 흐름으로 비춰지는 소셜 아카이브 앱입니다.",
        codeFact: "CloudKit 결정론적 레코드 ID(sub_{user}_{date})로 중복 제출 원천 방지 · 522KB 완전 오프라인 Three.js 구체 · 아랍어/히브리어 RTL 포함 10개 국어 지원 · 43개 테스트",
        connectedTo: ["Native iOS Division"]
      },
      {
        id: "minimal-transformer",
        term: "2025–2026 · 기초 구현",
        name: "밑바닥부터 짠 Transformer (NumPy 135줄 & C++ STL 214줄)",
        summary: "프레임워크 없이 행렬 곱과 Softmax만으로 Attention 메커니즘을 직접 구현해, 토큰 길이가 늘어날 때 메모리가 왜 급증하는지 손으로 확인한 기초 실험입니다.",
        codeFact: "LLM/minimal_transformer.py (135 LOC) & minimal_transformer.cpp (214 LOC) · 외부 딥러닝 프레임워크 0%",
        connectedTo: ["STACK112 (KV 캐시 -69% 감량 설계의 직접적 모태)"]
      },
      {
        id: "rl-prototypes",
        term: "2025 · 알고리즘 실험",
        name: "C++ Q-Learning & Python 17-액션 복싱 시뮬레이터",
        summary: "강화학습 에이전트가 플레이어를 상대로 어떻게 행동을 바꾸는지 실험하며, ‘실시간 학습보다 라운드 단위 동결이 인간에게 훨씬 공정하고 똑똑하게 느껴진다’는 결정적 통찰을 얻었습니다.",
        codeFact: "C++ 콘솔 테이블 Q-Learning → Python 17-액션 상태 공간 환경 → Swift 결정론적 HabitMemory로 진화",
        connectedTo: ["RIVAL (App Store v1.3)"]
      },
      {
        id: "symbolic-llm-quantum",
        term: "2026 · 심화 연구",
        name: "기호 그래프 추론(LLM_Proj) & 양자 프로토콜(GridCommit-Q)",
        summary: "신경망의 환각을 줄이기 위해 외부 패키지 없이 표준 라이브러리만으로 구현한 SQLite 지식 그래프(1,818 LOC)와, 양자 상태 검증 프로토콜(1,387 LOC · AWS Braket 실습) 연구입니다.",
        codeFact: "LLM_Proj (순수 Python 표준 라이브러리 1,818 LOC, 27 테스트) · QIIR GridCommit-Q (1,387 LOC)",
        connectedTo: ["STACK112 SummaryEvidencePlanner", "YUGEN 통계 검증 규율"]
      }
    ]
  },
  en: {
    kicker: "MARDYBUM R&D LAB · ORIGINS TO PRODUCTION",
    titleHtml: "How foundational equations became <em>shipped studio products.</em>",
    lead: "Every MardyBum release grew out of small, dependency-free experiments built to understand how things work under the hood. Select any research node below to trace how foundational code evolved into shipped software.",
    nodes: [
      {
        id: "design-agent",
        term: "2026 · Agent Plugin v1.0",
        name: "DESIGN Agent — Closed-Loop Personalized Design Agent",
        summary: "Evolved from read-only MCP v0.4.0 into a full agent plugin combining mockup ROI stripping, offline 8-axis OKLab/Scanpath CV, bimodal tolerance bands, 2D-raster-verified HTML draft boards, pairwise ranking ML, and the design-critic audit subagent.",
        codeFact: "TypeScript MCP (6 tools) + Rules/Skills/CLI/TUI · 1,416 LOC offline vision engine · 186 SHA-256 patterns · 15 test suites",
        connectedTo: ["DESIGN Agent", "WEASHION", "Project: NULL"]
      },
      {
        id: "wavy",
        term: "App Store Live · 6805607470",
        name: "WAVY (Today's Wave) — Collective Pulse & Personal Word on a 3D Globe",
        summary: "Submit one word a day to see how your personal focus intersects with regional and global currents on a self-contained offline 3D globe.",
        codeFact: "Deterministic CloudKit IDs (sub_{user}_{date}) · 522 KB offline Three.js globe · 10 languages including Arabic/Hebrew RTL · 43 tests",
        connectedTo: ["Native iOS Division"]
      },
      {
        id: "minimal-transformer",
        term: "2025–2026 · First Principles",
        name: "From-Scratch Transformer in 135-Line NumPy & 214-Line C++ STL",
        summary: "Implemented multi-head self-attention without PyTorch or TensorFlow to measure exact memory scaling across sequence lengths.",
        codeFact: "LLM/minimal_transformer.py (135 LOC) & minimal_transformer.cpp (214 LOC)",
        connectedTo: ["STACK112 (-69% KV Cache Optimization)"]
      },
      {
        id: "rl-prototypes",
        term: "2025 · Combat AI Lab",
        name: "C++ Tabular Q-Learning & Python 17-Action Boxing Environment",
        summary: "Revealed why mid-round policy mutation feels random to human players — directly inspiring RIVAL's round-frozen HabitMemory.",
        codeFact: "C++ Q-table prototype → Python 17-action gym → Swift 6 deterministic HabitMemory",
        connectedTo: ["RIVAL (App Store v1.3)"]
      },
      {
        id: "symbolic-llm-quantum",
        term: "2026 · Systems Research",
        name: "Symbolic Graph Memory (LLM_Proj) & Quantum Protocol (GridCommit-Q)",
        summary: "Zero-dependency Python stdlib SQLite symbolic graph engine (1,818 LOC) for grounded reasoning alongside quantum commitment verification (1,387 LOC + AWS Braket).",
        codeFact: "LLM_Proj (1,818 LOC, 27 tests) · QIIR GridCommit-Q (1,387 LOC)",
        connectedTo: ["STACK112 SummaryEvidencePlanner", "YUGEN Statistical Rigor"]
      }
    ]
  }
};
