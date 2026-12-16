import type { AppState, Document, Experience, Job } from "./types";
import { addDays, toDateStr, uid } from "./utils";

/** 데모용 샘플 데이터. 기업명과 공고는 모두 가상이다. */
export function createSeed(): AppState {
  const now = new Date();
  const d = (n: number) => toDateStr(addDays(now, n));
  // 일정 입력값(datetime-local)과 같은 로컬 시각 문자열
  const local = (n: number, h: number) => `${d(n)}T${String(h).padStart(2, "0")}:00`;
  const iso = (n: number, h = 10) => {
    const x = addDays(now, n);
    x.setHours(h, 0, 0, 0);
    return x.toISOString();
  };

  const resumeV1 = uid();
  const resumeV2 = uid();
  const coverV1 = uid();
  const portV1 = uid();

  const documents: Document[] = [
    {
      id: uid(),
      type: "이력서",
      title: "서비스 기획 이력서",
      createdAt: iso(-40),
      updatedAt: iso(-6),
      versions: [
        { id: resumeV1, version: 1, fileName: "resume_pm_v1.pdf", size: 182_311, mime: "application/pdf", note: "첫 작성본", text: "", createdAt: iso(-40) },
        { id: resumeV2, version: 2, fileName: "resume_pm_v2.pdf", size: 191_004, mime: "application/pdf", note: "AI 프로젝트 경험 보강", text: "", createdAt: iso(-6) },
      ],
    },
    {
      id: uid(),
      type: "자기소개서",
      title: "공통 자기소개서",
      createdAt: iso(-30),
      updatedAt: iso(-30),
      versions: [
        { id: coverV1, version: 1, fileName: "cover_letter_common.docx", size: 48_220, mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", note: "", text: "", createdAt: iso(-30) },
      ],
    },
    {
      id: uid(),
      type: "포트폴리오",
      title: "PM 포트폴리오",
      createdAt: iso(-25),
      updatedAt: iso(-25),
      versions: [
        { id: portV1, version: 1, fileName: "portfolio_pm.pdf", size: 4_812_330, mime: "application/pdf", note: "", text: "", createdAt: iso(-25) },
      ],
    },
  ];

  const base = (p: Partial<Job>): Job => ({
    id: uid(),
    url: "",
    source: "기타",
    company: "",
    position: "",
    title: "",
    deadline: null,
    jd: "",
    companyType: "기타 / 미확인",
    industry: "기타 / 미확인",
    memo: "",
    status: "관심 공고",
    appliedAt: null,
    bookmarked: false,
    linkedVersionIds: [],
    submission: null,
    schedules: [],
    result: "",
    analysis: null,
    match: null,
    createdAt: iso(-3),
    updatedAt: iso(-3),
    ...p,
  });

  const jobs: Job[] = [
    base({
      url: "https://example.com/jobs/nuri-commerce-ai-pm",
      source: "원티드",
      company: "누리커머스",
      position: "AI 서비스 기획자",
      title: "[누리커머스] AI 추천 서비스 기획자 (신입/경력 3년 이하)",
      deadline: d(2),
      companyType: "중견기업",
      industry: "판매·유통업",
      status: "지원 예정",
      bookmarked: true,
      linkedVersionIds: [resumeV2, portV1],
      jd: "주요 업무\n- 개인화 추천 및 AI 상담 서비스 기획\n- 요구사항 정의 및 개발/디자인 협업\n- 데이터 기반 서비스 개선 과제 도출\n\n자격 요건\n- 서비스 기획 또는 PM 경험\n- 데이터 분석 역량 (SQL, GA)\n- 원활한 커뮤니케이션 능력\n\n우대 사항\n- LLM, RAG 등 생성형 AI 서비스 기획 경험\n- 이커머스 도메인 이해",
      memo: "추천팀 리드가 컨퍼런스 발표한 내용 참고하기",
      createdAt: iso(-5),
    }),
    base({
      url: "https://example.com/jobs/flowlab-pm",
      source: "기업 채용 페이지",
      company: "플로우랩",
      position: "프로덕트 매니저",
      title: "B2B SaaS 프로덕트 매니저",
      deadline: d(5),
      companyType: "스타트업",
      industry: "IT·플랫폼",
      status: "지원 완료",
      appliedAt: iso(-2),
      linkedVersionIds: [resumeV2, coverV1],
      submission: {
        submittedAt: iso(-2),
        documents: [
          { versionId: resumeV2, documentId: documents[0].id, documentTitle: "서비스 기획 이력서", docType: "이력서", version: 2, fileName: "resume_pm_v2.pdf" },
          { versionId: coverV1, documentId: documents[1].id, documentTitle: "공통 자기소개서", docType: "자기소개서", version: 1, fileName: "cover_letter_common.docx" },
        ],
      },
      jd: "주요 업무\n- 워크플로 자동화 제품 로드맵 수립\n- 고객 인터뷰 및 문제 정의\n- 스프린트 운영\n\n자격 요건\n- 프로덕트 매니징 경험 또는 관련 프로젝트 경험\n- 정량/정성 데이터 기반 의사결정\n\n우대 사항\n- B2B SaaS 이해\n- Jira, Figma 활용",
      createdAt: iso(-8),
    }),
    base({
      url: "https://example.com/jobs/onsaemi-fintech",
      source: "사람인",
      company: "온새미금융",
      position: "디지털 서비스 기획",
      title: "2026 하반기 신입사원 공개채용 - 디지털 서비스 기획",
      deadline: d(9),
      companyType: "대기업",
      industry: "금융·핀테크",
      status: "관심 공고",
      jd: "주요 업무\n- 모바일 뱅킹 앱 서비스 기획\n- 고객 여정 분석 및 개선\n\n자격 요건\n- 4년제 대학 졸업(예정)자\n\n우대 사항\n- 금융 도메인 관심\n- UX 리서치 경험",
      createdAt: iso(-1),
    }),
    base({
      url: "https://example.com/jobs/hanbit-pharma",
      source: "잡코리아",
      company: "한빛제약",
      position: "DX 기획",
      title: "DX추진팀 디지털 전환 기획 담당",
      deadline: d(1),
      companyType: "중견기업",
      industry: "식품·바이오",
      status: "관심 공고",
      jd: "주요 업무\n- 사내 업무 디지털 전환 과제 기획\n- 데이터 대시보드 구축 협업\n\n자격 요건\n- 프로젝트 관리 경험\n\n우대 사항\n- Power BI, Tableau",
      createdAt: iso(-4),
    }),
    base({
      url: "https://example.com/jobs/green-logis",
      source: "링커리어",
      company: "그린로지스",
      position: "물류 데이터 분석 인턴",
      title: "체험형 인턴 - 물류 데이터 분석",
      deadline: d(14),
      companyType: "중소기업",
      industry: "물류·운송",
      status: "서류 합격",
      appliedAt: iso(-12),
      schedules: [{ id: uid(), title: "1차 실무 면접", date: local(3, 14), memo: "온라인 화상 면접" }],
      jd: "주요 업무\n- 배송 데이터 분석 및 리포팅\n\n자격 요건\n- SQL, Python 기초",
      createdAt: iso(-15),
    }),
    base({
      url: "https://example.com/jobs/brix-studio",
      source: "원티드",
      company: "브릭스튜디오",
      position: "콘텐츠 서비스 PM",
      title: "웹툰 플랫폼 콘텐츠 서비스 PM",
      deadline: null,
      companyType: "스타트업",
      industry: "콘텐츠·미디어",
      status: "면접 진행",
      appliedAt: iso(-18),
      schedules: [{ id: uid(), title: "2차 임원 면접", date: local(5, 11) }],
      jd: "주요 업무\n- 작품 추천 및 구독 상품 기획\n\n자격 요건\n- 서비스 기획 경험 1년 이상",
      createdAt: iso(-20),
    }),
    base({
      url: "https://example.com/jobs/daehan-precision",
      source: "사람인",
      company: "대한정밀",
      position: "생산관리 기획",
      title: "스마트팩토리 생산관리 기획 신입",
      deadline: d(-3),
      companyType: "중소기업",
      industry: "제조업",
      status: "불합격",
      appliedAt: iso(-25),
      result: "서류 탈락",
      jd: "주요 업무\n- MES 운영 기획",
      createdAt: iso(-28),
    }),
    base({
      url: "https://example.com/jobs/moa-health",
      source: "자소설닷컴",
      company: "모아헬스케어",
      position: "헬스케어 앱 기획",
      title: "헬스케어 앱 서비스 기획자",
      deadline: d(21),
      companyType: "기타 / 미확인",
      industry: "IT·플랫폼",
      status: "관심 공고",
      jd: "주요 업무\n- 건강관리 앱 신규 기능 기획\n\n우대 사항\n- 헬스케어 도메인 경험",
      createdAt: iso(0),
    }),
  ];

  const experiences: Experience[] = [
    {
      id: uid(),
      name: "제조 기업 AI 상담 챗봇 구축 프로젝트",
      category: "산학 프로젝트",
      period: "2025.03 - 2025.08",
      role: "PM",
      tasks: ["요구사항 정의", "프로젝트 일정 관리", "PoC 기획 및 사용자 테스트"],
      skills: ["AI 서비스 기획", "RAG", "프로젝트 관리"],
      achievements: ["초기 상담 시간 66.7% 단축"],
      source: "PM 포트폴리오 v1",
      evidence: "RAG 기반 상담 챗봇 PoC를 통해 초기 상담 응대 시간을 66.7% 단축함",
      verified: true,
      createdAt: iso(-25),
    },
    {
      id: uid(),
      name: "교내 중고거래 플랫폼 데이터 분석",
      category: "동아리 프로젝트",
      period: "2024.09 - 2024.12",
      role: "데이터 분석 담당",
      tasks: ["SQL로 거래 데이터 추출", "이탈 구간 분석", "개선안 제안"],
      skills: ["데이터 분석", "SQL", "GA"],
      achievements: ["거래 완료율 12%p 개선안 도출"],
      source: "서비스 기획 이력서 v2",
      evidence: "거래 퍼널 분석을 통해 채팅-결제 구간 이탈 원인을 도출하고 개선안을 제안함",
      verified: true,
      createdAt: iso(-6),
    },
    {
      id: uid(),
      name: "IT 스타트업 서비스 기획 인턴",
      category: "인턴",
      period: "2025.12 - 2026.02",
      role: "서비스 기획 인턴",
      tasks: ["화면 설계서 작성", "QA 및 배포 일정 관리"],
      skills: ["서비스 기획", "Figma", "Jira"],
      achievements: [],
      source: "서비스 기획 이력서 v2",
      evidence: "신규 온보딩 플로우 화면 설계서 작성 및 QA 진행",
      verified: false,
      createdAt: iso(-6),
    },
  ];

  return {
    profile: { name: "", desiredRole: "서비스 기획 / PM", onboarded: false },
    plan: "free",
    aiUsage: { month: toDateStr(now).slice(0, 7), count: 0 },
    jobs,
    documents,
    experiences,
    drafts: [],
  };
}
