export const COMPANY_TYPES = ["대기업", "중견기업", "중소기업", "스타트업", "공공기관", "기타 / 미확인"] as const;
export type CompanyType = (typeof COMPANY_TYPES)[number];

export const INDUSTRIES = [
  "제조업",
  "판매·유통업",
  "IT·플랫폼",
  "금융·핀테크",
  "식품·바이오",
  "물류·운송",
  "콘텐츠·미디어",
  "기타 / 미확인",
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const APPLICATION_STATUSES = [
  "관심 공고",
  "지원 예정",
  "지원 완료",
  "서류 합격",
  "면접 진행",
  "최종 합격",
  "불합격",
  "지원 포기",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const SOURCES = ["사람인", "잡코리아", "원티드", "링커리어", "자소설닷컴", "리멤버", "기업 채용 페이지", "기타"] as const;
export type Source = (typeof SOURCES)[number];

export const DOC_TYPES = ["이력서", "자기소개서", "포트폴리오"] as const;
export type DocType = (typeof DOC_TYPES)[number];

export type Schedule = {
  id: string;
  title: string; // 예: 1차 면접
  date: string; // YYYY-MM-DDTHH:mm
  memo?: string;
};

export type JDAnalysis = {
  job_title: string;
  summary: string;
  key_tasks: string[];
  required_skills: string[];
  preferred_skills: string[];
  keywords: string[];
  analyzedAt: string;
};

export type ExperienceMatch = {
  experience_id: string;
  relevance: "high" | "medium" | "low";
  reason: string;
  evidence: string;
  matched_skills: string[];
};

export type MatchResult = {
  matches: ExperienceMatch[];
  gaps: string[];
  appeal_points: string[];
  matchedAt: string;
};

export type SubmissionSnapshot = {
  versionId: string;
  documentId: string;
  documentTitle: string;
  docType: DocType;
  version: number;
  fileName: string;
};

export type Job = {
  id: string;
  url: string;
  source: Source;
  company: string;
  position: string; // 직무명
  title: string; // 공고명
  deadline: string | null; // YYYY-MM-DD, null = 상시채용
  jd: string;
  companyType: CompanyType;
  industry: Industry;
  classificationReason?: string;
  memo: string;
  status: ApplicationStatus;
  appliedAt: string | null;
  bookmarked: boolean;
  linkedVersionIds: string[];
  submission: { submittedAt: string; documents: SubmissionSnapshot[] } | null;
  schedules: Schedule[];
  result: string;
  analysis: JDAnalysis | null;
  match: MatchResult | null;
  createdAt: string;
  updatedAt: string;
};

export type DocVersion = {
  id: string;
  version: number;
  fileName: string;
  size: number;
  mime: string;
  note: string;
  text: string; // 추출된 텍스트 (경험 추출용)
  createdAt: string;
};

export type Document = {
  id: string;
  type: DocType;
  title: string;
  versions: DocVersion[];
  createdAt: string;
  updatedAt: string;
};

export type Experience = {
  id: string;
  name: string;
  category: string;
  period: string;
  role: string;
  tasks: string[];
  skills: string[];
  achievements: string[];
  source: string;
  evidence: string;
  verified: boolean;
  createdAt: string;
};

export type CoverLetterDraft = {
  id: string;
  jobId: string;
  question: string;
  intent: string;
  direction: string[];
  experienceIds: string[];
  draft: string;
  createdAt: string;
};

export type Profile = {
  name: string;
  desiredRole: string;
  onboarded: boolean;
};

export type Plan = "free" | "premium";

/** 토스 결제 1건 (화면 표시용 요약. 원본은 토스에 있음) */
export type PaymentRecord = {
  paymentKey: string;
  orderId: string;
  orderName: string;
  amount: number;
  method: string;
  status: "DONE" | "CANCELED";
  approvedAt: string;
  canceledAt?: string | null;
  receiptUrl?: string | null;
};

/** Premium 이용권. 자동 갱신 없이 expiresAt 까지 이용한다. */
export type Subscription = {
  plan: "premium";
  status: "active" | "canceled" | "expired";
  startedAt: string;
  expiresAt: string;
  orderId: string;
  paymentKey: string;
};

export type AppState = {
  profile: Profile;
  plan: Plan;
  subscription?: Subscription | null;
  payments?: PaymentRecord[];
  aiUsage: { month: string; count: number };
  jobs: Job[];
  documents: Document[];
  experiences: Experience[];
  drafts: CoverLetterDraft[];
};

export const FREE_AI_LIMIT = 10;
export const PREMIUM_AI_LIMIT = 300;
