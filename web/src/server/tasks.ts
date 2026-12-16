import "server-only";
import { z } from "zod";
import { COMPANY_TYPES, INDUSTRIES } from "@/lib/types";
import { GUARDRAIL, structured } from "./claude";

type Out<T> = { data: T; mode: "ai" | "fallback"; reason?: string };

/* ------------------------------------------------------------------ */
/* 공고 정보 추출 + 기업/산업 분류                                         */
/* ------------------------------------------------------------------ */

export const JobExtractSchema = z.object({
  company: z.string().describe("기업명. 확인 불가하면 빈 문자열"),
  position: z.string().describe("직무명 (예: 서비스 기획자)"),
  title: z.string().describe("채용공고 제목"),
  deadline: z.string().nullable().describe("지원 마감일 YYYY-MM-DD. 상시채용 또는 확인 불가면 null"),
  jd: z.string().describe("주요 업무/자격 요건/우대 사항 중심의 JD 본문. 원문 문장을 정리만 하고 새로 만들지 않는다"),
  company_type: z.enum(COMPANY_TYPES),
  industry: z.enum(INDUSTRIES),
  classification_reason: z.string().describe("기업 형태와 산업 분류 근거 한두 문장"),
});
export type JobExtract = z.infer<typeof JobExtractSchema>;

const CLASSIFY_RULES = `기업 형태 분류 규칙:
- 기업 형태는 기업명과 공고 안에 드러난 기업 정보(임직원 수, 계열사, 상장 여부, 투자 단계 등)를 근거로만 판단한다.
- JD 내용만으로 기업 규모를 추정하지 않는다. 근거가 부족하면 반드시 '기타 / 미확인'.
- 산업 도메인도 근거가 부족하면 '기타 / 미확인'.`;

export async function extractJob(input: { url: string; pageText: string; hints: Partial<JobExtract> }): Promise<Out<JobExtract>> {
  const today = new Date().toISOString().slice(0, 10);
  const r = await structured({
    schema: JobExtractSchema,
    system: `너는 채용공고 페이지에서 정보를 구조화하는 도우미다. 오늘 날짜는 ${today}이다.\n${CLASSIFY_RULES}\n${GUARDRAIL}`,
    content: `채용공고 URL: ${input.url}\n\n메타데이터 힌트(JSON):\n${JSON.stringify(input.hints)}\n\n페이지 텍스트:\n${input.pageText}`,
  });
  if (r.mode === "ai") return { data: r.data, mode: "ai" };
  return { data: heuristicExtract(input), mode: "fallback", reason: r.reason };
}

export async function classifyJob(input: { company: string; title: string; jd: string }): Promise<Out<Pick<JobExtract, "company_type" | "industry" | "classification_reason">>> {
  const schema = JobExtractSchema.pick({ company_type: true, industry: true, classification_reason: true });
  const r = await structured({
    schema,
    system: `너는 채용공고의 기업 형태와 산업 도메인을 분류한다.\n${CLASSIFY_RULES}\n${GUARDRAIL}`,
    content: `기업명: ${input.company}\n공고명: ${input.title}\n\nJD:\n${input.jd}`,
  });
  if (r.mode === "ai") return { data: r.data, mode: "ai" };
  return {
    data: { company_type: "기타 / 미확인", industry: guessIndustry(`${input.company} ${input.title} ${input.jd}`), classification_reason: "규칙 기반 키워드 분류 결과예요. 직접 확인해주세요." },
    mode: "fallback",
    reason: r.reason,
  };
}

function heuristicExtract(input: { pageText: string; hints: Partial<JobExtract> }): JobExtract {
  const h = input.hints;
  const text = input.pageText;
  const dateMatch = text.match(/(20\d{2})[.\-/년\s]+(\d{1,2})[.\-/월\s]+(\d{1,2})/);
  const deadline =
    h.deadline ??
    (dateMatch ? `${dateMatch[1]}-${dateMatch[2].padStart(2, "0")}-${dateMatch[3].padStart(2, "0")}` : null);
  return {
    company: h.company ?? "",
    position: h.position ?? "",
    title: h.title ?? "",
    deadline,
    jd: h.jd ?? text.slice(0, 3000),
    company_type: "기타 / 미확인",
    industry: guessIndustry(`${h.company ?? ""} ${h.title ?? ""} ${text.slice(0, 4000)}`),
    classification_reason: "규칙 기반 키워드 분류 결과예요. 직접 확인해주세요.",
  };
}

function guessIndustry(text: string): JobExtract["industry"] {
  const t = text.toLowerCase();
  const rules: [JobExtract["industry"], RegExp][] = [
    ["금융·핀테크", /금융|은행|증권|보험|카드|핀테크|fintech|payment|결제/],
    ["식품·바이오", /식품|제약|바이오|헬스케어|의료|bio|pharma/],
    ["물류·운송", /물류|운송|배송|로지스|logistics|해운|항공/],
    ["콘텐츠·미디어", /콘텐츠|미디어|웹툰|게임|방송|엔터|media|content/],
    ["판매·유통업", /커머스|유통|리테일|쇼핑|commerce|retail|마켓/],
    ["제조업", /제조|생산|공장|반도체|자동차|화학|정밀|mes/],
    ["IT·플랫폼", /플랫폼|saas|소프트웨어|개발|it|앱|ai|데이터/],
  ];
  for (const [label, re] of rules) if (re.test(t)) return label;
  return "기타 / 미확인";
}

/* ------------------------------------------------------------------ */
/* JD 분석                                                              */
/* ------------------------------------------------------------------ */

export const JDSchema = z.object({
  job_title: z.string(),
  summary: z.string().describe("이 포지션을 한두 문장으로 요약"),
  key_tasks: z.array(z.string()),
  required_skills: z.array(z.string()),
  preferred_skills: z.array(z.string()),
  keywords: z.array(z.string()).describe("직무 키워드 5~10개"),
});

export async function analyzeJD(input: { position: string; jd: string }): Promise<Out<z.infer<typeof JDSchema>>> {
  const r = await structured({
    schema: JDSchema,
    system: `너는 채용공고 JD를 분석해 핵심 업무와 필수/우대 역량을 정리한다. JD에 적힌 내용만 정리한다.\n${GUARDRAIL}`,
    content: `직무명: ${input.position}\n\nJD 원문:\n${input.jd}`,
  });
  if (r.mode === "ai") return { data: r.data, mode: "ai" };
  return { data: heuristicJD(input), mode: "fallback", reason: r.reason };
}

function sectionLines(jd: string, headers: RegExp) {
  const lines = jd.split(/\n/).map((l) => l.trim());
  const out: string[] = [];
  let on = false;
  for (const l of lines) {
    if (!l) continue;
    const isHeader = /업무|자격|요건|우대|복지|혜택|절차|근무/.test(l) && l.replace(/[-•·*\s]/g, "").length < 15;
    if (isHeader) {
      on = headers.test(l);
      continue;
    }
    if (on) out.push(l.replace(/^[-•·*\d.)\s]+/, ""));
  }
  return out.filter(Boolean).slice(0, 8);
}

function heuristicJD(input: { position: string; jd: string }): z.infer<typeof JDSchema> {
  const tasks = sectionLines(input.jd, /업무|담당/);
  const req = sectionLines(input.jd, /자격|요건|필수/);
  const pref = sectionLines(input.jd, /우대/);
  const words = Array.from(
    new Set((input.jd.match(/[A-Za-z][A-Za-z+#.]{1,}|[가-힣]{2,}(?:\s?기획|\s?분석|\s?관리)/g) ?? []).map((w) => w.trim())),
  ).slice(0, 8);
  return {
    job_title: input.position,
    summary: "규칙 기반으로 JD 섹션을 나눈 결과예요. AI 연결 시 더 정확한 분석이 제공돼요.",
    key_tasks: tasks,
    required_skills: req,
    preferred_skills: pref,
    keywords: words,
  };
}

/* ------------------------------------------------------------------ */
/* 문서 → 경험 추출                                                      */
/* ------------------------------------------------------------------ */

export const ExperienceSchema = z.object({
  experiences: z.array(
    z.object({
      name: z.string().describe("경험명"),
      category: z.string().describe("프로젝트, 인턴, 경력, 대외활동, 수상, 교육 등"),
      period: z.string().describe("기간. 문서에 없으면 빈 문자열"),
      role: z.string(),
      tasks: z.array(z.string()),
      skills: z.array(z.string()),
      achievements: z.array(z.string()).describe("문서에 명시된 성과만. 수치는 원문 그대로"),
      evidence: z.string().describe("이 경험의 근거가 되는 원문 문장 그대로 인용"),
    }),
  ),
});

export async function extractExperiences(input: {
  sourceLabel: string;
  text?: string;
  pdfBase64?: string;
}): Promise<Out<z.infer<typeof ExperienceSchema>>> {
  const content: Parameters<typeof structured>[0]["content"] = [];
  if (input.pdfBase64) {
    content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: input.pdfBase64 } });
  }
  content.push({
    type: "text",
    text: `출처 문서: ${input.sourceLabel}\n\n${input.text ? `문서 텍스트:\n${input.text}\n\n` : ""}위 문서에서 지원자의 경험(프로젝트, 경력, 인턴, 대외활동 등)을 모두 찾아 구조화해줘. 같은 경험은 하나로 합친다.`,
  });
  const r = await structured({
    schema: ExperienceSchema,
    system: `너는 이력서·자기소개서·포트폴리오에서 지원자의 경험을 추출해 경험 데이터베이스로 구조화한다.\n${GUARDRAIL}\n- evidence에는 반드시 원문 문장을 그대로 인용한다.`,
    content,
    maxTokens: 16000,
  });
  if (r.mode === "ai") return { data: r.data, mode: "ai" };
  return { data: heuristicExperiences(input.text ?? ""), mode: "fallback", reason: r.reason };
}

function heuristicExperiences(text: string): z.infer<typeof ExperienceSchema> {
  const paras = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 30 && /프로젝트|인턴|담당|수행|개발|기획|분석|운영/.test(p))
    .slice(0, 6);
  return {
    experiences: paras.map((p) => {
      const first = p.split("\n")[0].slice(0, 60);
      const nums = p.match(/[^.\n]*\d+(?:\.\d+)?\s?(?:%|%p|배|명|건|원|시간)[^.\n]*/g) ?? [];
      return {
        name: first,
        category: /인턴/.test(p) ? "인턴" : /프로젝트/.test(p) ? "프로젝트" : "경험",
        period: p.match(/20\d{2}[.\-/]\d{1,2}\s?[-~]\s?20\d{2}[.\-/]\d{1,2}/)?.[0] ?? "",
        role: "",
        tasks: [],
        skills: [],
        achievements: nums.map((n) => n.trim()).slice(0, 3),
        evidence: p.slice(0, 200),
      };
    }),
  };
}

/* ------------------------------------------------------------------ */
/* JD ↔ 경험 매칭                                                        */
/* ------------------------------------------------------------------ */

export const MatchSchema = z.object({
  matches: z.array(
    z.object({
      experience_id: z.string(),
      relevance: z.enum(["high", "medium", "low"]),
      reason: z.string().describe("이 경험이 해당 공고에 적합한 이유"),
      evidence: z.string().describe("경험 데이터의 근거 문장 인용"),
      matched_skills: z.array(z.string()),
    }),
  ),
  gaps: z.array(z.string()).describe("JD가 요구하지만 경험 DB에서 근거를 찾지 못한 역량"),
  appeal_points: z.array(z.string()).describe("지원 문서에서 강조하면 좋을 추가 어필 요소"),
});

type ExpLite = { id: string; name: string; role: string; tasks: string[]; skills: string[]; achievements: string[]; evidence: string };

export async function matchExperiences(input: {
  jd: string;
  analysis: unknown;
  experiences: ExpLite[];
}): Promise<Out<z.infer<typeof MatchSchema>>> {
  const r = await structured({
    schema: MatchSchema,
    system: `너는 채용공고 요구 역량과 지원자의 검증된 경험 DB를 비교해 관련 경험을 추천한다. 경험 DB에 없는 경험을 만들지 않으며 experience_id는 주어진 id만 사용한다. 관련성이 높은 순으로 정렬한다.\n${GUARDRAIL}`,
    content: `JD 분석 결과:\n${JSON.stringify(input.analysis)}\n\nJD 원문:\n${input.jd}\n\n경험 DB:\n${JSON.stringify(input.experiences)}`,
    effort: "medium",
  });
  if (r.mode === "ai") {
    const ids = new Set(input.experiences.map((e) => e.id));
    return { data: { ...r.data, matches: r.data.matches.filter((m) => ids.has(m.experience_id)) }, mode: "ai" };
  }
  return { data: heuristicMatch(input), mode: "fallback", reason: r.reason };
}

function heuristicMatch(input: { jd: string; analysis: unknown; experiences: ExpLite[] }): z.infer<typeof MatchSchema> {
  const jd = input.jd.toLowerCase();
  const scored = input.experiences
    .map((e) => {
      const hits = e.skills.filter((s) => jd.includes(s.toLowerCase()));
      return { e, hits };
    })
    .filter((x) => x.hits.length > 0)
    .sort((a, b) => b.hits.length - a.hits.length);
  return {
    matches: scored.map(({ e, hits }) => ({
      experience_id: e.id,
      relevance: hits.length >= 2 ? "high" : "medium",
      reason: `JD에 '${hits.join(", ")}' 키워드가 포함되어 있어요.`,
      evidence: e.evidence,
      matched_skills: hits,
    })),
    gaps: [],
    appeal_points: ["규칙 기반 키워드 매칭 결과예요. AI 연결 시 근거와 부족 역량까지 분석돼요."],
  };
}

/* ------------------------------------------------------------------ */
/* 자기소개서 작성 보조                                                   */
/* ------------------------------------------------------------------ */

export const CoverLetterSchema = z.object({
  intent: z.string().describe("문항이 평가하려는 의도"),
  direction: z.array(z.string()).describe("작성 방향 3~5개"),
  experience_ids: z.array(z.string()).describe("초안에 사용한 경험 id"),
  draft: z.string().describe("자기소개서 초안. 경험 DB에 있는 사실과 수치만 사용"),
});

export async function draftCoverLetter(input: {
  company: string;
  position: string;
  jd: string;
  question: string;
  charLimit: number;
  experiences: ExpLite[];
}): Promise<Out<z.infer<typeof CoverLetterSchema>>> {
  const r = await structured({
    schema: CoverLetterSchema,
    system: `너는 지원자의 실제 경험만으로 자기소개서 초안을 돕는 코치다. 경험 DB에 없는 경험, 성과, 수치를 절대 만들지 않는다. 근거가 부족한 부분은 [보완 필요: ...]로 표시해 지원자가 채우게 한다. 과장된 표현과 상투적인 문장을 피한다.\n${GUARDRAIL}`,
    content: `기업: ${input.company}\n직무: ${input.position}\n\nJD:\n${input.jd}\n\n자기소개서 문항: ${input.question}\n글자 수 제한: 약 ${input.charLimit}자\n\n경험 DB:\n${JSON.stringify(input.experiences)}`,
    effort: "medium",
    maxTokens: 12000,
  });
  if (r.mode === "ai") return { data: r.data, mode: "ai" };
  const top = input.experiences.slice(0, 2);
  return {
    data: {
      intent: "AI가 연결되지 않아 문항 의도 분석을 건너뛰었어요.",
      direction: ["문항이 묻는 역량을 한 문장으로 먼저 정의하세요.", "경험 1개를 상황-행동-결과 순서로 구체화하세요.", "지원 직무와 연결되는 배운 점으로 마무리하세요."],
      experience_ids: top.map((e) => e.id),
      draft: top
        .map((e) => `[${e.name}] ${e.role ? `${e.role}로서 ` : ""}${e.tasks.join(", ")}을(를) 수행했습니다. ${e.achievements.join(", ")}\n[보완 필요: 이 경험이 ${input.company} ${input.position} 직무와 연결되는 이유]`)
        .join("\n\n"),
    },
    mode: "fallback",
    reason: r.reason,
  };
}
