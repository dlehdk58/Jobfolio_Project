"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Copy, Search, Sparkles, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Job } from "@/lib/types";
import { cn, formatDate, isActiveStatus } from "@/lib/utils";
import { Button, EmptyState, Field, Input, Label, Notice, PageHeader, Spinner, Textarea } from "@/components/ui";
import { CompanyThumb, DdayText } from "@/components/job-card";
import { JobAIPanel, toExpLite, useAICall } from "@/components/job-ai";

export default function AssistantPage() {
  const { state } = useStore();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const jobs = useMemo(
    () =>
      [...state.jobs]
        .filter(isActiveStatus)
        .filter((j) => !q || `${j.company} ${j.position} ${j.title}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999")),
    [state.jobs, q],
  );
  const [jobId, setJobId] = useState<string | null>(params.get("job") ?? jobs[0]?.id ?? null);
  const [tab, setTab] = useState<"analysis" | "cover">(params.get("job") ? "cover" : "analysis");
  const job = state.jobs.find((j) => j.id === jobId) ?? null;

  return (
    <div>
      <PageHeader title="AI 지원 도우미" description="JD 핵심 역량을 분석하고, 내 경험 DB에서 근거를 찾아 지원 문서 작성을 도와드려요." />

      <div className="grid grid-cols-[300px_1fr] gap-8">
        <aside className="h-fit rounded-card p-3 shadow-line">
          <div className="relative mb-2">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="진행 중인 공고 검색"
              aria-label="공고 검색"
              className="h-9 w-full rounded-control bg-subtle pl-9 pr-3 text-[14px] outline-none focus:bg-white focus:shadow-line-primary"
            />
          </div>
          <ul className="scrollbar-thin flex max-h-[640px] flex-col gap-0.5 overflow-y-auto">
            {jobs.map((j) => (
              <li key={j.id}>
                <button
                  type="button"
                  onClick={() => setJobId(j.id)}
                  className={cn("state-layer flex w-full items-center gap-3 rounded-control px-2.5 py-2.5 text-left", jobId === j.id && "bg-primary-soft")}
                  aria-current={jobId === j.id}
                >
                  <CompanyThumb company={j.company} size="sm" className="h-9 w-9 text-[13px]" />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-[14px] font-semibold", jobId === j.id ? "text-primary" : "text-heading")}>{j.position || j.title}</span>
                    <span className="t-caption block truncate">{j.company}</span>
                  </span>
                  <DdayText deadline={j.deadline} className="text-[12px]" />
                </button>
              </li>
            ))}
            {jobs.length === 0 && <p className="px-2 py-6 text-center text-[13px] text-secondary">진행 중인 공고가 없어요.</p>}
          </ul>
        </aside>

        <div className="min-w-0">
          {!job ? (
            <EmptyState title="왼쪽에서 공고를 선택하세요" description="공고를 선택하면 JD 분석, 경험 매칭, 자기소개서 초안 작성을 시작할 수 있어요." action={<Button href="/jobs/new" variant="primary">공고 등록하기</Button>} />
          ) : (
            <>
              <div className="mb-2 flex items-center gap-3">
                <p className="text-[15px] font-semibold text-body">{job.company}</p>
                <Label>{job.industry}</Label>
              </div>
              <h2 className="t-heading">{job.position || job.title}</h2>
              <div className="mb-6 mt-5 flex gap-7 border-b border-hairline">
                {(
                  [
                    ["analysis", "JD 분석 · 경험 매칭"],
                    ["cover", "자기소개서 작성 보조"],
                  ] as const
                ).map(([k, l]) => (
                  <button key={k} type="button" onClick={() => setTab(k)} className={cn("relative h-12 text-[16px] font-semibold", tab === k ? "text-heading" : "text-secondary hover:text-heading")}>
                    {l}
                    {tab === k && <span className="absolute inset-x-0 -bottom-px h-[2px] bg-heading" />}
                  </button>
                ))}
              </div>
              {tab === "analysis" ? <JobAIPanel key={job.id} job={job} /> : <CoverLetterTool key={job.id} job={job} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CoverLetterTool({ job }: { job: Job }) {
  const { state, addDraft, deleteDraft } = useStore();
  const { busy, msg, run } = useAICall();
  const verified = state.experiences.filter((e) => e.verified);
  const recommended = job.match?.matches.map((m) => m.experience_id).filter((id) => verified.some((e) => e.id === id)) ?? [];
  const [question, setQuestion] = useState("");
  const [limit, setLimit] = useState(800);
  const [selected, setSelected] = useState<string[]>(recommended.length ? recommended.slice(0, 3) : verified.slice(0, 2).map((e) => e.id));
  const [result, setResult] = useState<{ intent: string; direction: string[]; experience_ids: string[]; draft: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const drafts = state.drafts.filter((d) => d.jobId === job.id);

  async function generate() {
    const r = await run<{ intent: string; direction: string[]; experience_ids: string[]; draft: string }>("cover", "/api/ai/cover-letter", {
      company: job.company,
      position: job.position,
      jd: job.jd,
      question,
      charLimit: limit,
      experiences: verified.filter((e) => selected.includes(e.id)).map(toExpLite),
    });
    if (r) {
      setResult(r.data);
      setDraft(r.data.draft);
      setSaved(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="grid grid-cols-[1fr_120px] gap-3">
        <Field label="자기소개서 문항" required>
          <Textarea value={question} onChange={(e) => setQuestion(e.target.value)} className="min-h-20" placeholder="예: 지원 직무와 관련해 문제를 정의하고 해결한 경험을 구체적으로 작성해주세요." />
        </Field>
        <Field label="글자 수">
          <Input type="number" min={200} max={3000} step={100} value={limit} onChange={(e) => setLimit(Number(e.target.value))} />
        </Field>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[13px] font-semibold text-heading">
            사용할 경험 <span className="text-primary">{selected.length}</span>
          </p>
          {recommended.length > 0 && <span className="t-caption">경험 매칭 결과로 추천된 경험을 미리 선택했어요.</span>}
        </div>
        {verified.length === 0 ? (
          <EmptyState title="확정한 경험이 없어요" description="경험 DB에서 경험을 검토하고 확정하면 근거로 사용할 수 있어요." action={<Button href="/experiences">경험 DB로 이동</Button>} />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {verified.map((e) => {
              const on = selected.includes(e.id);
              return (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSelected((s) => (on ? s.filter((x) => x !== e.id) : [...s, e.id]))}
                  className={cn("state-layer flex items-start gap-3 rounded-card p-3.5 text-left", on ? "bg-primary-soft shadow-line-primary" : "shadow-line")}
                >
                  <span className={cn("mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px]", on ? "bg-primary text-white" : "shadow-line")}>{on && <Check size={13} strokeWidth={3} />}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold text-heading">{e.name}</span>
                    <span className="t-caption block truncate">{[e.role, ...e.skills.slice(0, 3)].filter(Boolean).join(" · ")}</span>
                  </span>
                  {recommended.includes(e.id) && <Label tone="blue" className="ml-auto shrink-0">추천</Label>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button variant="primary" size="lg" onClick={generate} disabled={!!busy || !question.trim() || !selected.length} icon={busy ? <Spinner /> : <Sparkles size={18} />}>
          {busy ? "초안 작성 중" : "초안 생성"}
        </Button>
      </div>

      {result && (
        <section className="grid grid-cols-[1fr_280px] gap-6 border-t border-hairline pt-8">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="t-heading">초안</h3>
              <span className={cn("text-[13px]", draft.length > limit ? "font-semibold text-danger" : "text-secondary")}>
                {draft.length} / {limit}자
              </span>
            </div>
            <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} className="min-h-80 text-[15px]" />
            <p className="t-caption mt-2">[보완 필요] 표시는 근거가 부족한 부분이에요. 실제 경험으로 채워주세요. AI 초안은 참고용이며 최종 제출 책임은 본인에게 있어요.</p>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                icon={copied ? <Check size={16} /> : <Copy size={16} />}
                onClick={async () => {
                  await navigator.clipboard.writeText(draft);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? "복사됨" : "복사"}
              </Button>
              <Button
                variant="primary"
                disabled={saved}
                onClick={() => {
                  addDraft({ jobId: job.id, question, intent: result.intent, direction: result.direction, experienceIds: result.experience_ids, draft });
                  setSaved(true);
                }}
              >
                {saved ? "저장됨" : "초안 저장"}
              </Button>
            </div>
          </div>
          <aside className="flex flex-col gap-4">
            <div className="rounded-card bg-subtle p-4">
              <p className="mb-1.5 text-[13px] font-semibold text-heading">문항 의도</p>
              <p className="text-[14px] leading-[1.65] text-body">{result.intent}</p>
            </div>
            <div className="rounded-card bg-subtle p-4">
              <p className="mb-1.5 text-[13px] font-semibold text-heading">작성 방향</p>
              <ol className="list-decimal pl-4 text-[14px] leading-[1.65] text-body">
                {result.direction.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ol>
            </div>
          </aside>
        </section>
      )}

      {drafts.length > 0 && (
        <section className="border-t border-hairline pt-8">
          <h3 className="t-heading mb-4">저장한 초안 {drafts.length}</h3>
          <ul className="flex flex-col gap-3">
            {drafts.map((d) => (
              <li key={d.id} className="rounded-card p-5 shadow-line">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="t-subtitle">{d.question}</p>
                    <p className="t-caption mt-0.5">
                      {formatDate(d.createdAt, true)} · {d.draft.length}자
                    </p>
                  </div>
                  <button type="button" aria-label="초안 삭제" onClick={() => confirm("초안을 삭제할까요?") && deleteDraft(d.id)} className="state-layer flex h-8 w-8 items-center justify-center rounded-control text-secondary">
                    <Trash2 size={15} />
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-[14px] leading-[1.7] text-body">{d.draft}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
