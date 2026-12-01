// MardyBum Studio Identity, Two-Way Translator Philosophy, Optical Scrubber, Divisions & DESIGN Agent (KO / EN)

export const STUDIO_CONTENT = {
  ko: {
    hero: {
      eyebrow: "MARDYBUM · INDEPENDENT PRODUCT STUDIO",
      titleMain: "Understanding",
      titleItalic: "the Unspoken.",
      krLine: "말로 표현되지 않은 것을 이해하다.",
      lead: "세상의 어려운 전문 지식과 말로 설명하기 어려운 개인의 감각을 왜곡 없이 번역해, 누구나 스스로 이해하고 선택할 수 있는 서비스로 전달합니다.",
      fieldModes: [
        {
          id: "sensation",
          coord: "LENS 01 / SUBJECTIVE",
          label: "(01) 주관적 체감",
          caption: "사람마다 다르게 일렁이는 감각과 불편함 — 평균으로 납작해지기 전의 생생한 경험."
        },
        {
          id: "analysis",
          coord: "LENS 02 / OBJECTIVE",
          label: "(02) 객관적 분석",
          caption: "AI·데이터·비전·물리 엔진이 원문과 감각에 정밀한 좌표와 눈금을 부여합니다."
        },
        {
          id: "understanding",
          coord: "LENS 03 / CLARITY",
          label: "(03) 자기 이해",
          caption: "정답을 강요하는 판정기가 아니라, 원문을 지킨 번역으로 스스로 판단하게 돕는 시선."
        }
      ]
    },
    philosophy: {
      originKicker: "MardyBum의 출발점 · 양방향 번역가",
      originHeadline: "투덜거림은 평균이 놓친 개인의 감각이며, MardyBum은 세상의 지식과 감각을 잇는 양방향 번역가입니다.",
      originParagraphs: [
        "MardyBum은 ‘투덜쟁이’라는 또 다른 자아에서 출발했습니다. 같은 옷을 입어도 불편한 지점이 다르고, 같은 화면을 보아도 마음을 끄는 조형의 결이 다릅니다.",
        "AI로 각 분야의 지식을 평생 수련하지 않아도 쓰임새를 분석해 제품화할 수 있는 시대에, 전문 지식이 없는 일반 사용자도 그 혜택을 이해하고 바로 쓰게 옮기는 일 — 그리고 좋은 번역가로서 유창한 오역 대신 원문의 핵심과 예외를 지키는 일이 MardyBum의 역할입니다."
      ],
      translatorAxes: [
        {
          kicker: "01 · 바깥 → 안 · 전문 지식의 일상 번역",
          body: "방대한 대법원 판례(STACK112)나 4겹 의류 3D 충돌 물리(WEASHION)처럼 진입장벽이 높은 지식을 비전공자도 이해하고 바로 쓸 수 있는 서비스로 옮깁니다."
        },
        {
          kicker: "02 · 안 → 바깥 · 말 없는 감각의 구조 번역",
          body: "설명하기 어려운 시각 취향(DESIGN Agent), 색채 분위기(YUGEN), 무의식적 습관(RIVAL)을 평균 기준에 맞추지 않고 눈으로 확인 가능한 좌표로 정리합니다."
        }
      ],
      scrubber: {
        kicker: "OPTICAL TRANSLATION LENS · 광학 번역 스캐너",
        headline: "광학선을 좌우로 드래그해 ‘왜곡 없는 번역’과 ‘흔한 AI 오역’의 차이를 직접 스캔해 보세요.",
        mardyLabel: "MardyBum 원문 보존",
        typicalLabel: "흔한 AI 오역·단정",
        hint: "LENS POSITION · 좌우로 드래그하거나 슬라이더로 번역 전후를 비교하세요",
        cases: [
          {
            tab: "01 STACK112 · 판례",
            dir: "바깥 → 안 · 법률 판례 번역",
            code: "대법원 2026으552",
            anchor: "UTF-16 [142..184]",
            rawHead: "“이행명령으로 기존의 의무를 변경하거나 새로운 의무를 창설할 수 없음”",
            rawBody: "긴 판결문 속에 법리·예외·부정 판단·주문이 뒤섞여 있어 비전공 수험생이 핵심과 예외를 놓치기 쉽습니다.",
            okKicker: "MARDYBUM · 원문 보존 번역",
            okBadge: "E0 LOCKED · 입력 주문 3/3",
            okHead: "기존 의무 변경·신규 창설 불가(소극) + 원문 위치 직접 연결",
            okBody: "입력 단계에 주문(3/3)과 앞 문맥을 보존하고, 1B 생성 한계(출력 0/3)는 폴백·원문 대조로 투명하게 방어합니다.",
            okTrace: "TRACE: E0 ↔ UTF-16 [142..184] · VERIFIED",
            okVerdict: "FAITHFUL",
            errKicker: "TYPICAL AI · 유창한 오역 사례",
            errBadge: "POLARITY FLIPPED",
            errHead: "“제64조에 따라 금전지급·유아인도 내용을 변경할 수 있다”",
            errBody: "표면 문장은 매끄럽지만 원문의 부정 판단(‘소극’)을 정반대로 뒤집어 수험생에게 치명적 오답을 전달합니다.",
            errTrace: "TRACE: BROKEN · 원문 근거 유실",
            errVerdict: "HALLUCINATED"
          },
          {
            tab: "02 WEASHION · 3D 물리",
            dir: "바깥 → 안 · 물리 기하 번역",
            code: "C++17 BULLET3 BVH",
            anchor: "4-LAYER MESH",
            rawHead: "신체 치수 + 피부·이너·아우터 4겹 삼각형 메쉬 충돌 계산",
            rawBody: "어깨·가슴 단면과 다중 레이어 충돌 방정식은 일반 쇼핑객이 숫자로 읽거나 직관적으로 상상하기 어렵습니다.",
            okKicker: "MARDYBUM · 착용 여유 번역",
            okBadge: "피부 관통 1.04mm",
            okHead: "내 어깨·가슴 3D 여유량과 잔여 겹침 한계(62.20mm) 동시 공개",
            okBody: "평균 사이즈를 대신 정해주지 않고, 내 치수와 3D 실루엣을 나란히 비춰 스스로 핏을 선택하게 합니다.",
            okTrace: "4-SLOT -36% · CACHE 0.072ms",
            okVerdict: "TANGIBLE",
            errKicker: "GENERIC COMMERCE · 평균화",
            errBadge: "BODY FLATTENED",
            errHead: "“175cm / 70kg → L 사이즈 추천”",
            errBody: "어깨 너비와 상체 비율이 전혀 다른 사람들을 하나의 평균 구간에 끼워 맞춰 실제 착용 불편함을 지워버립니다.",
            errTrace: "GENERIC SIZE BUCKET",
            errVerdict: "FLATTENED"
          },
          {
            tab: "03 DESIGN Agent · 취향",
            dir: "안 → 바깥 · 말 없는 취향 번역",
            code: "8-AXIS OFFLINE CV",
            anchor: "BIMODAL GAP 80pt",
            rawHead: "“극단적 미니멀(8%)도 좋고 강렬한 원색(88%)도 좋은데 설명이 안 돼요”",
            rawBody: "마음에 드는 화면을 보면 단번에 끌리지만, 그 이유를 명확한 언어로 설명하기 어렵습니다.",
            okKicker: "MARDYBUM · 양봉(Bimodal) 번역",
            okBadge: "2 BANDS PRESERVED",
            okHead: "저채도 [4–14%] · 고채도 [82–92%] 분리 보존 + 자동 코드 감리",
            okBody: "양극단을 어중간한 평균으로 합치지 않고 8축 좌표와 초안 보드로 번역해 내 취향의 기준을 세웁니다.",
            okTrace: "SLOT A [8%] + SLOT B [88%] · INTACT",
            okVerdict: "PERSONALIZED",
            errKicker: "UNFILTERED AI · 상투적 템플릿",
            errBadge: "MEAN COLLAPSE (48%)",
            errHead: "“중간 채도(48%) + 3단 균등 카드 + 박스 좌측 세로선” 출력",
            errBody: "두 극단을 단순 평균 내어 사용자가 가장 싫어하는 어중간한 색감과 기계적 템플릿으로 덮어버립니다.",
            errTrace: "AI CLICHÉ OVERRIDE",
            errVerdict: "CLICHÉ"
          },
          {
            tab: "04 YUGEN · 색채 감정",
            dir: "안 → 바깥 · 모호한 감정 번역",
            code: "249 RGB SPACE",
            anchor: "10 FAMILIES",
            rawHead: "오늘 무심코 칠한 색채 조합 속에 담긴 말로 설명 안 되는 분위기",
            rawBody: "감정은 단일 단어와 백분율로 떨어지지 않지만, 선택한 색채의 결에는 솔직한 기분이 남습니다.",
            okKicker: "MARDYBUM · 전시 해설 번역",
            okBadge: "임상 진단 배제",
            okHead: "10대 감정군 친연도와 3D 색채 분포를 전시 해설 카드로 전달",
            okBody: "파생 표본 데이터 누수 위험을 포착해 점수가 높은 모델 교체도 보류하고 정직한 해석만 제공합니다.",
            okTrace: "0 SINGLETONS · 0 RGB COLLISIONS",
            okVerdict: "REFLECTIVE",
            errKicker: "BLACK-BOX AI · 단정적 판정",
            errBadge: "OVERCLAIMED",
            errHead: "“당신의 현재 감정은 우울 82%입니다”",
            errBody: "불완전한 소표본 추정치를 확정 진단처럼 단정해 사람의 감정을 함부로 라벨링합니다.",
            errTrace: "UNVERIFIED DIAGNOSIS",
            errVerdict: "OVERCLAIMED"
          }
        ]
      },
      principlesKicker: "BOUNDARY PRINCIPLES · 감각과 번역 사이의 세 가지 원칙",
      principles: [
        { num: "01", text: "감각은 분석으로 대체할 수 없습니다." },
        { num: "02", text: "데이터가 개인의 경험을 완벽하게 설명할 수는 없습니다." },
        { num: "03", text: "분석과 번역은 정답을 강요하는 수단이 아니라, 스스로 이해하도록 돕는 수단이어야 합니다." }
      ],
      triad: [
        {
          num: "01",
          name: "주관적 체감",
          en: "SUBJECTIVE EXPERIENCE",
          tags: ["감각", "감정", "생각", "개인적 불편함"],
          desc: "사람이 실제로 느끼는 감각, 감정, 취향, 그리고 말로 설명하기 어려운 개인적인 불편함입니다. 어떤 감각은 숫자로 치환될 수 없으며 분석으로 대체될 수 없습니다."
        },
        {
          num: "02",
          name: "객관적 분석과 번역",
          en: "OBJECTIVE TRANSLATION",
          tags: ["AI·RAG", "비전·물리", "근거 추적", "시각화·구조화"],
          desc: "보이지 않던 감각과 난해한 전문 지식을 구체화하기 위한 데이터, 비전, 알고리즘, 물리 계산입니다. 유창한 오역 대신 원문의 근거와 한계를 지키며 번역합니다."
        },
        {
          num: "03",
          name: "자기 이해",
          en: "SELF-UNDERSTANDING",
          tags: ["명확한 관점", "자율적 판단", "경험의 구체화"],
          desc: "주관적 체감과 왜곡 없는 번역이 나란히 놓일 때, 사용자는 “복잡하니 결과만 믿으라”는 지시를 따르는 대신 이유를 납득한 상태에서 내 기준대로 직접 선택하게 됩니다."
        }
      ],
      manifestation: {
        kicker: "UNIFIED DNA · INDIVIDUAL EXPRESSION",
        headline: "모든 프로젝트가 같은 형태일 필요는 없습니다.",
        lead: "게임은 게임으로서의 몰입을, 패션은 착용의 감각을, 법률 학습은 정확한 근거 확인을 추구합니다. 중요한 것은 결과물의 형태가 아니라, 사람의 경험과 지식의 쓰임새를 얼마나 왜곡 없이 번역했는가입니다.",
        items: [
          { slug: "weashion", name: "WEASHION", feeling: "바깥→안 · 3D 물리 → 착용 여유", medium: "신체 치수와 4겹 의류 접촉을 C++17 3D 물리 공간에서 직접 눈으로 확인하도록 번역" },
          { slug: "yugen", name: "YUGEN", feeling: "안→바깥 · 색채 → 감정 해설", medium: "자유 드로잉의 색채를 임상 진단 대신 3D RGB 분포와 전시 해설 카드로 번역" },
          { slug: "rival", name: "RIVAL", feeling: "안→바깥 · 무의식 습관 → 링 피드백", medium: "라운드 중 정책을 동결하고 종료 시 습관을 반영해 ‘읽고 공략하는’ 공정한 대결 구현" },
          { slug: "project-null", name: "Project: NULL", feeling: "바깥→안 · 3D 빛 → ASCII 타격감", medium: "상용 엔진 없이 순수 Metal 35셰이더로 3D 그림자와 전투 무게를 실시간 문자 밀도로 번역" },
          { slug: "stack112", name: "STACK112", feeling: "바깥→안 · 대법원 판례 → 근거 학습", medium: "외부 전송 없는 온디바이스 하이브리드 검색과 원문 주문 입력 확보(3/3)·1B 한계 분리 검증" },
          { slug: "design-agent", name: "DESIGN Agent", feeling: "안→바깥 · 말 없는 취향 → 조형 좌표", medium: "8축 비전·양봉 밴드·저비용 HTML 보드·자동 감리로 말 없는 취향을 맞춤 디자인으로 번역" }
        ],
        cta: "이 제품 자세히 보기"
      },
      values: [
        { idx: "01", title: "정의보다 경험 · Experience over Definition" },
        { idx: "02", title: "판단보다 이해 · Understanding over Judgment" },
        { idx: "03", title: "일반화보다 개별성 · Individuality over Generalization" },
        { idx: "04", title: "기술은 표현과 번역의 수단 · Technology as a Medium" },
        { idx: "05", title: "객관성과 주관성의 공존 · Objectivity with Subjectivity" },
        { idx: "06", title: "유창한 오역보다 왜곡 없는 이해 전달 · Faithful Translation over Fluent Hallucination" }
      ]
    },
    divisions: {
      items: [
        {
          id: "ai",
          name: "Applied AI & Data",
          tag: "DIVISION 01 · ON-DEVICE AI, AGENTS & STATISTICAL INTEGRITY",
          headline: "유창한 오역 대신 원문과 근거를 지키는 정직한 AI 시스템",
          summary: "온디바이스 판례 하이브리드 RAG에서 입력 근거(주문 3/3)와 1B 생성 한계(출력 0/3·부정 반전)를 분리 규명하고(STACK112), 합성 데이터 누수 위험이 있으면 고득점 모델 교체를 보류하며(YUGEN), 말 없는 취향을 8축 양봉 밴드와 감리 에이전트로 구조화합니다(DESIGN Agent).",
          outPct: 68,
          pdf: "pdf/Im_Jaehyun_Portfolio_AI_Data.pdf",
          pdfLabel: "AI & 데이터 기술 백서 (12p PDF)",
          exploreLabel: "AI & 데이터 디비전 상세 보기"
        },
        {
          id: "ios",
          name: "Native iOS Products",
          tag: "DIVISION 02 · END-TO-END APPLE NATIVE SOFTWARE",
          headline: "전문 지식과 일상의 감각을 손끝의 네이티브 제품으로",
          summary: "오프라인에서 즉시 열리는 판례 학습, 내 몸 치수로 입어보는 3D 피팅룸, 전 세계의 오늘을 비추는 3D 구체까지 기획·설계·스토어 출시(App Store 5종)·운영 전 과정을 직접 완주합니다.",
          outPct: 54,
          pdf: "pdf/Im_Jaehyun_Portfolio_iOS.pdf",
          pdfLabel: "네이티브 iOS 기술 백서 (12p PDF)",
          exploreLabel: "iOS 프로덕트 디비전 상세 보기"
        },
        {
          id: "game",
          name: "Graphics & Game",
          tag: "DIVISION 03 · ZERO-ENGINE METAL SHADERS & PHYSICS",
          headline: "상용 엔진 없이 밑바닥부터 깎아낸 빛과 물리 반응",
          summary: "기성 게임 엔진의 평균적인 조작감에 타협하지 않기 위해 Apple Metal GPU 셰이더 35개와 C++ 공간 충돌 트리를 직접 작성했습니다. 베기의 역경직, 내 버릇을 기억하는 라이벌, 옷감의 밀착을 실시간으로 구현합니다.",
          outPct: 38,
          pdf: "pdf/Im_Jaehyun_Portfolio_Game_Graphics.pdf",
          pdfLabel: "그래픽스 & 게임 기술 백서 (12p PDF)",
          exploreLabel: "그래픽스 & 게임 디비전 상세 보기"
        }
      ]
    },
    designHighlight: {
      kicker: "폐루프 개인화 디자인 에이전트 · DESIGN Agent v1.0",
      title: "말로 설명하기 어려운 취향을 8축으로 번역해, 맞춤 디자인으로 출력합니다.",
      lead: "정적 조회형 MCP를 넘어, 오프라인 8축 비전·Scanpath 분석, 양봉(Bimodal) 허용 밴드, 2D 래스터 재검증 HTML 보드, 쌍대 순위 학습, 그리고 전용 감리 서브에이전트(design-critic)가 하나의 폐루프로 작동합니다.",
      points: [
        { num: "01", text: "목업 외곽 자동 제거 + 컬러칩 오염 차단 8축 비전(OKLab·현저성·스냅라인·Scanpath)" },
        { num: "02", text: "양극단 취향을 평균으로 뭉개지 않는 양봉(Bimodal) 밴드 & 스타일 슬롯 자동 분기" },
        { num: "03", text: "본 구현 전 저비용 HTML 초안 보드(A/B·슬라이더) + 상투성 자동 코드 감리" }
      ],
      ctaDetail: "DESIGN Agent 체험 & 상세 보기",
      ctaLab: "R&D 랩 연구 계보",
      ctaNpm: "npm 패키지"
    }
  },
  en: {
    hero: {
      eyebrow: "MARDYBUM · INDEPENDENT PRODUCT STUDIO",
      titleMain: "Understanding",
      titleItalic: "the Unspoken.",
      krLine: "말로 표현되지 않은 것을 이해하다.",
      lead: "Translating complex domain knowledge into everyday clarity — and unspoken human sensation into structured coordinates — without ever distorting the source.",
      fieldModes: [
        {
          id: "sensation",
          coord: "LENS 01 / SUBJECTIVE",
          label: "(01) Sensation",
          caption: "Fluid personal sensation and unspoken friction before averages flatten them."
        },
        {
          id: "analysis",
          coord: "LENS 02 / OBJECTIVE",
          label: "(02) Analysis",
          caption: "AI, vision, data, and physics assign measurable coordinates without distorting truth."
        },
        {
          id: "understanding",
          coord: "LENS 03 / CLARITY",
          label: "(03) Self-Understanding",
          caption: "Never a verdict-issuing black box — a faithful lens helping people judge for themselves."
        }
      ]
    },
    philosophy: {
      originKicker: "Origin of MardyBum · Two-Way Translator",
      originHeadline: "Grumbling is what averages missed — and MardyBum is a two-way translator between expertise and lived sensation.",
      originParagraphs: [
        "MardyBum began from an alter ego — the ‘grumbler.’ Even in identical garments or interfaces, every person feels discomfort at a different seam and resonates with a distinct visual rhythm.",
        "In an era where AI makes specialized domains approachable without decades of narrow apprenticeship, our duty is to lower barriers for everyday people while acting as faithful translators — never trading source accuracy and nuance for fluent hallucination."
      ],
      translatorAxes: [
        {
          kicker: "01 · OUTSIDE → IN · TRANSLATING EXPERTISE",
          body: "Turning dense court precedents (STACK112) and 4-layer 3D cloth mechanics (WEASHION) into trustworthy tools anyone can understand and use immediately."
        },
        {
          kicker: "02 · INSIDE → OUT · TRANSLATING SENSATION",
          body: "Giving structure to unspoken visual taste (DESIGN Agent), subtle color mood (YUGEN), and unconscious habits (RIVAL) without collapsing them into averages."
        }
      ],
      scrubber: {
        kicker: "OPTICAL TRANSLATION LENS · DRAG TO INSPECT",
        headline: "Drag the 1px optical hairline across raw reality to contrast faithful translation against fluent distortion.",
        mardyLabel: "MardyBum Faithful",
        typicalLabel: "Typical AI Distortion",
        hint: "LENS POSITION · Drag horizontally or scrub to inspect raw source vs translated output",
        cases: [
          {
            tab: "01 STACK112 · Law",
            dir: "OUT → IN · LEGAL PRECEDENT",
            code: "CASE 2026EU552",
            anchor: "UTF-16 [142..184]",
            rawHead: "“An enforcement order cannot alter existing obligations or create new ones.”",
            rawBody: "Dense rulings interweave facts, exceptions, negative holdings, and verdicts, making misreading easy for non-lawyers.",
            okKicker: "MARDYBUM · SOURCE-GROUNDED",
            okBadge: "E0 LOCKED · 3/3 INPUT VERDICTS",
            okHead: "Negative holding preserved verbatim + exact UTF-16 source anchor",
            okBody: "Preserves 3/3 dispositions at input and isolates the 1B generator bottleneck (0/3 raw output) behind verifiable fallback guards.",
            okTrace: "TRACE: E0 ↔ UTF-16 [142..184] · VERIFIED",
            okVerdict: "FAITHFUL",
            errKicker: "TYPICAL AI · FLUENT MISTRANSLATION",
            errBadge: "POLARITY FLIPPED",
            errHead: "“Under Art. 64, payment and custody obligations may be modified.”",
            errBody: "Sounds effortless and authoritative while silently reversing the court's negative holding into a dangerous falsehood.",
            errTrace: "TRACE: BROKEN · SOURCE LOST",
            errVerdict: "HALLUCINATED"
          },
          {
            tab: "02 WEASHION · 3D Fit",
            dir: "OUT → IN · 3D CLOTH PHYSICS",
            code: "C++17 BULLET3 BVH",
            anchor: "4-LAYER MESH",
            rawHead: "Personal body specs + 4-layer garment triangle collision geometry",
            rawBody: "Multi-layer contact equations across shoulder seams are unreadable as flat numbers for everyday shoppers.",
            okKicker: "MARDYBUM · TANGIBLE EASE",
            okBadge: "1.04mm SKIN OVERLAP",
            okHead: "Live 3D shoulder & chest ease alongside disclosed 62.20mm cloth limit",
            okBody: "Never dictates a generic letter size — pairs real measurements with 3D silhouette so you judge fit yourself.",
            okTrace: "4-SLOT -36% · CACHE 0.072ms",
            okVerdict: "TANGIBLE",
            errKicker: "GENERIC COMMERCE · AVERAGING",
            errBadge: "BODY FLATTENED",
            errHead: "“175 cm / 70 kg → Recommended Size: L”",
            errBody: "Compresses distinct shoulder widths and torso proportions into one generic bucket, erasing real physical discomfort.",
            errTrace: "GENERIC SIZE BUCKET",
            errVerdict: "FLATTENED"
          },
          {
            tab: "03 DESIGN Agent · Taste",
            dir: "IN → OUT · UNSPOKEN TASTE",
            code: "8-AXIS OFFLINE CV",
            anchor: "BIMODAL GAP 80pt",
            rawHead: "“I love stark 8% monochrome AND vivid 88% accents, but can't explain why.”",
            rawBody: "Visual instinct knows instantly what resonates, yet rarely fits cleanly into verbal prompts or a single average.",
            okKicker: "MARDYBUM · BIMODAL TRANSLATION",
            okBadge: "2 BANDS PRESERVED",
            okHead: "Preserves both [4–14%] and [82–92%] bands + automated critic audit",
            okBody: "Refuses to average opposing tastes into muddy middle ground — translates references into verifiable 8-axis draft boards.",
            okTrace: "SLOT A [8%] + SLOT B [88%] · INTACT",
            okVerdict: "PERSONALIZED",
            errKicker: "UNFILTERED AI · CLICHÉ DEFAULT",
            errBadge: "MEAN COLLAPSE (48%)",
            errHead: "“Mid-chroma 48% + 3-column rounded cards + left accent bar”",
            errBody: "Averages away your extremes and stamps out the exact generic template you wanted to avoid.",
            errTrace: "AI CLICHÉ OVERRIDE",
            errVerdict: "CLICHÉ"
          },
          {
            tab: "04 YUGEN · Color Mood",
            dir: "IN → OUT · SUBTLE ATMOSPHERE",
            code: "249 RGB SPACE",
            anchor: "10 FAMILIES",
            rawHead: "An unspoken atmosphere carried by the colors chosen on a blank canvas",
            rawBody: "Human mood resists clinical percentages, yet unconscious color choices leave an honest trace.",
            okKicker: "MARDYBUM · GALLERY REFLECTION",
            okBadge: "ZERO DIAGNOSIS",
            okHead: "10 emotion-family affinities & 3D color space framed as gallery commentary",
            okBody: "Even withheld a higher-scoring RandomForest model upon detecting sibling-sample leakage, protecting interpretive honesty.",
            okTrace: "0 SINGLETONS · 0 RGB COLLISIONS",
            okVerdict: "REFLECTIVE",
            errKicker: "BLACK-BOX AI · VERDICT",
            errBadge: "OVERCLAIMED",
            errHead: "“Your current emotional state is 82% Melancholic.”",
            errBody: "Presents noisy small-sample classification as clinical certainty, labeling people instead of aiding reflection.",
            errTrace: "UNVERIFIED DIAGNOSIS",
            errVerdict: "OVERCLAIMED"
          }
        ]
      },
      principlesKicker: "BOUNDARY PRINCIPLES · THREE RULES BETWEEN SENSATION & TRANSLATION",
      principles: [
        { num: "01", text: "Sensation can never be replaced by analysis." },
        { num: "02", text: "Data can never exhaustively explain an individual's lived experience." },
        { num: "03", text: "Analysis and translation must serve self-understanding — never impose verdicts." }
      ],
      triad: [
        {
          num: "01",
          name: "Subjective Experience",
          en: "SENSATION · EMOTION · PERSONAL FRICTION",
          tags: ["Sensation", "Emotion", "Thought", "Personal Friction"],
          desc: "What a person genuinely feels in body and eye. Sensation cannot be replaced by computation, and no dataset can exhaust lived perception."
        },
        {
          num: "02",
          name: "Objective Translation",
          en: "AI · RAG · VISION · PHYSICAL STRUCTURE",
          tags: ["AI & RAG", "Vision & Physics", "Source Anchors", "Visualization"],
          desc: "Technical instruments translating both complex expertise and unspoken sensation into legible structure — preserving source nuance over fluent guesses."
        },
        {
          num: "03",
          name: "Self-Understanding",
          en: "PERSPECTIVE · AUTONOMY · CLARITY",
          tags: ["Clear Perspective", "Human Autonomy", "Tangible Clarity"],
          desc: "When subjective sensation and faithful translation stand side by side, people stop obeying black-box answers and decide clearly on their own terms."
        }
      ],
      manifestation: {
        kicker: "UNIFIED DNA · INDIVIDUAL EXPRESSION",
        headline: "Not every project needs the same shape.",
        lead: "A game pursues visceral immersion; fashion pursues tactile fit; legal study pursues source fidelity. What unites every release is faithful translation of expertise and human experience.",
        items: [
          { slug: "weashion", name: "WEASHION", feeling: "OUT→IN · 3D Physics → Fit", medium: "Translates body proportions and 4-layer cloth contact into a C++17 3D fitting room" },
          { slug: "yugen", name: "YUGEN", feeling: "IN→OUT · Color → Reflection", medium: "Maps freehand drawing colors into 3D RGB space and gallery notes without clinical labels" },
          { slug: "rival", name: "RIVAL", feeling: "IN→OUT · Habits → Ring Rhythm", medium: "Freezes mid-round policy and adapts between rounds so combat feels fair, readable, and alive" },
          { slug: "project-null", name: "Project: NULL", feeling: "OUT→IN · 3D Light → ASCII", medium: "Pure 35-shader Metal pipeline translating 3D shadow depth into crisp real-time ASCII combat" },
          { slug: "stack112", name: "STACK112", feeling: "OUT→IN · Precedent → Study", medium: "Offline hybrid RAG securing 3/3 input rulings while isolating 1B output bottlenecks cleanly" },
          { slug: "design-agent", name: "DESIGN Agent", feeling: "IN→OUT · Taste → Coordinates", medium: "8-axis CV, bimodal bands, low-cost HTML boards, and automated code critique" }
        ],
        cta: "Explore this release"
      },
      values: [
        { idx: "01", title: "Experience over Definition" },
        { idx: "02", title: "Understanding over Judgment" },
        { idx: "03", title: "Individuality over Generalization" },
        { idx: "04", title: "Technology as a Medium of Translation" },
        { idx: "05", title: "Objectivity with Subjectivity" },
        { idx: "06", title: "Faithful Translation over Fluent Hallucination" }
      ]
    },
    divisions: {
      items: [
        {
          id: "ai",
          name: "Applied AI & Data",
          tag: "DIVISION 01 · ON-DEVICE AI, AGENTS & STATISTICAL INTEGRITY",
          headline: "Source-grounded AI systems that never trade accuracy for fluency",
          summary: "Isolating input evidence retention (3/3 verdicts) from 1B generator bottlenecks in offline legal RAG (STACK112), defending against data leakage in small-sample ML (YUGEN), and modeling bimodal visual taste with closed-loop critique (DESIGN Agent).",
          outPct: 68,
          pdf: "pdf/Im_Jaehyun_Portfolio_AI_Data.pdf",
          pdfLabel: "AI & Data Technical Dossier (12p PDF)",
          exploreLabel: "Explore AI & Data Division"
        },
        {
          id: "ios",
          name: "Native iOS Products",
          tag: "DIVISION 02 · END-TO-END APPLE NATIVE SOFTWARE",
          headline: "Tactile native apps translating expertise and friction into clarity",
          summary: "Offline-ready legal study workflows, body-measurement 3D fitting rooms, and global daily pulse globes — owned end-to-end across 5 shipped App Store releases.",
          outPct: 54,
          pdf: "pdf/Im_Jaehyun_Portfolio_iOS.pdf",
          pdfLabel: "Native iOS Technical Dossier (12p PDF)",
          exploreLabel: "Explore Native iOS Division"
        },
        {
          id: "game",
          name: "Graphics & Game",
          tag: "DIVISION 03 · ZERO-ENGINE METAL SHADERS & PHYSICS",
          headline: "Custom Metal shaders and C++ spatial solvers built from first principles",
          summary: "Zero Unity or Unreal dependency: 35 hand-written Metal GPU shaders for 3D ASCII combat (Project: NULL), habit-reading boxing AI (RIVAL), and independent C++17 BVH garment collision trees (WEASHION).",
          outPct: 38,
          pdf: "pdf/Im_Jaehyun_Portfolio_Game_Graphics.pdf",
          pdfLabel: "Graphics & Game Technical Dossier (12p PDF)",
          exploreLabel: "Explore Graphics & Game Division"
        }
      ]
    },
    designHighlight: {
      kicker: "Closed-Loop Personalized Design Agent · DESIGN Agent v1.0",
      title: "Translating unspoken visual taste across 8 axes into tailored design.",
      lead: "Evolved from a read-only MCP into a closed-loop agent plugin combining offline 8-axis CV & Scanpath extraction, bimodal tolerance bands, 2D-raster-verified HTML draft boards, pairwise ranking ML, and an automated code-critique subagent.",
      points: [
        { num: "01", text: "Auto-strips mockup mattes & isolates color swatches across 8 OKLab/Scanpath CV axes" },
        { num: "02", text: "Bimodal band preservation & automatic StyleSlot branching prevent average-collapse" },
        { num: "03", text: "Low-cost A/B HTML draft board + Pairwise Ranking ML + automated design-critic audit" }
      ],
      ctaDetail: "Explore DESIGN Agent & Live 8-Axis Board",
      ctaLab: "R&D Lab Lineage",
      ctaNpm: "npm Package"
    }
  }
};
