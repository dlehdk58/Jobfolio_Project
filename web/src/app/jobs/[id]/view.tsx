"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Bookmark, CalendarPlus, ExternalLink, Pencil, Trash2, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/types";
import { cn, formatDate, nowISO, uid } from "@/lib/utils";
import { Button, EmptyState, Field, Input, Label, Notice, Panel, Select, Textarea } from "@/components/ui";
import { CompanyThumb, DdayText, StatusLabel } from "@/components/job-card";
import { JobFields, type JobDraft } from "@/components/job-fields";
import { JobAIPanel } from "@/components/job-ai";
import { SubmitDocs } from "@/components/submit-docs";

type Tab = "info" | "ai" | "drafts";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { state, updateJob, deleteJob } = useStore();
  const job = state.jobs.find((j) => j.id === id);
  const [tab, setTab] = useState<Tab>("info");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<JobDraft | null>(null);
  const [sched, setSched] = useState({ title: "", date: "" });
  const [memo, setMemo] = useState(job?.memo ?? "");

  if (!job) {
    return (
      <div className="pt-16">
        <EmptyState title="공고를 찾을 수 없어요" description="삭제되었거나 잘못된 주소예요." action={<Button href="/jobs">공고 목록으로</Button>} />
      </div>
    );
  }
  const drafts = state.drafts.filter((d) => d.jobId === job.id);

  function setStatus(s: ApplicationStatus) {
    const patch: Partial<typeof job> = { status: s };
    if (["지원 완료", "서류 합격", "면접 진행", "최종 합격", "불합격"].includes(s) && !job!.appliedAt) patch.appliedAt = nowISO();
    updateJob(job!.id, patch);
  }

  function startEdit() {
    const { url, source, company, position, title, deadline, jd, companyType, industry, classificationReason, memo, status } = job!;
    setDraft({ url, source, company, position, title, deadline, jd, companyType, industry, classificationReason, memo, status });
    setEditing(true);
  }

  return (
    <div className="pt-8">
      <Link href="/jobs" className="inline-flex items-center gap-1 text-[14px] text-secondary hover:text-heading">
        <ArrowLeft size={16} /> 채용공고
      </Link>

      {params.get("created") && (
        <div className="mt-4">
          <Notice>공고를 저장했어요. 문서를 연결하거나 AI로 JD를 분석해 지원을 준비해 보세요.</Notice>
        </div>
      )}

      {/* 상단 헤더 */}
      <div className="mt-5 flex items-start gap-6">
        <div className="card-media h-[120px] w-[180px] shrink-0">
          <CompanyThumb company={job.company} industry={job.industry} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-body">{job.company}</p>
          <h1 className="t-page mt-1">{job.position || job.title}</h1>
          {job.title && job.position && <p className="mt-1 truncate text-[15px] text-secondary">{job.title}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <StatusLabel status={job.status} />
            <Label>{job.companyType}</Label>
            <Label>{job.industry}</Label>
            <Label>{job.source}</Label>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-3">
          <div className="text-right">
            <DdayText deadline={job.deadline} className="text-[20px] font-bold" />
            <p className="t-caption mt-0.5">{job.deadline ? `${formatDate(job.deadline)} 마감` : "상시채용"}</p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              aria-pressed={job.bookmarked}
              onClick={() => updateJob(job.id, { bookmarked: !job.bookmarked })}
              icon={<Bookmark size={15} fill={job.bookmarked ? "currentColor" : "none"} />}
              className={job.bookmarked ? "text-primary" : ""}
            >
              북마크
            </Button>
            {job.url && (
              <Button size="sm" href={job.url} target="_blank" rel="noopener noreferrer" icon={<ExternalLink size={15} />}>
                원본 공고
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-[1fr_340px] gap-10">
        <div className="min-w-0">
          <div className="mb-6 flex gap-7 border-b border-hairline">
            {(
              [
                ["info", "공고 정보"],
                ["ai", "AI 분석 · 경험 매칭"],
                ["drafts", `자기소개서 ${drafts.length ? drafts.length : ""}`],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={cn("relative h-12 text-[16px] font-semibold", tab === k ? "text-heading" : "text-secondary hover:text-heading")}
              >
                {l}
                {tab === k && <span className="absolute inset-x-0 -bottom-px h-[2px] bg-heading" />}
              </button>
            ))}
          </div>

          {tab === "info" &&
            (editing && draft ? (
              <div>
                <JobFields value={draft} onChange={setDraft} showStatus={false} />
                <div className="mt-6 flex justify-end gap-2">
                  <Button onClick={() => setEditing(false)}>취소</Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      updateJob(job.id, { ...draft, deadline: draft.deadline || null });
                      setMemo(draft.memo);
                      setEditing(false);
                    }}
                  >
                    변경사항 저장
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="t-heading">JD 원문</h2>
                  <Button size="sm" onClick={startEdit} icon={<Pencil size={14} />}>
                    공고 정보 수정
                  </Button>
                </div>
                {job.jd ? (
                  <div className="whitespace-pre-wrap rounded-card bg-subtle p-6 text-[15px] leading-[1.8] text-body">{job.jd}</div>
                ) : (
                  <EmptyState title="JD가 비어 있어요" description="공고 정보 수정에서 JD 원문을 붙여넣어 주세요." />
                )}
                {job.classificationReason && <p className="t-caption mt-4 leading-[1.6]">AI 분류 근거: {job.classificationReason}</p>}
                <dl className="mt-8 grid grid-cols-3 gap-y-4 border-t border-hairline pt-6 text-[14px]">
                  <dt className="text-secondary">등록일</dt>
                  <dd className="col-span-2 text-heading">{formatDate(job.createdAt)}</dd>
                  <dt className="text-secondary">마지막 수정</dt>
                  <dd className="col-span-2 text-heading">{formatDate(job.updatedAt, true)}</dd>
                  <dt className="text-secondary">원본 URL</dt>
                  <dd className="col-span-2 truncate text-heading">{job.url || "-"}</dd>
                </dl>
              </div>
            ))}

          {tab === "ai" && <JobAIPanel job={job} />}

          {tab === "drafts" && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="t-heading">이 공고의 자기소개서 초안</h2>
                <Button size="sm" variant="primary" href={`/assistant?job=${job.id}`}>
                  새 초안 작성
                </Button>
              </div>
              {drafts.length ? (
                <ul className="flex flex-col gap-4">
                  {drafts.map((d) => (
                    <li key={d.id} className="rounded-card p-5 shadow-line">
                      <p className="t-subtitle">{d.question}</p>
                      <p className="t-caption mt-1">{formatDate(d.createdAt, true)} · {d.draft.length}자</p>
                      <p className="mt-3 line-clamp-4 whitespace-pre-wrap text-[14px] leading-[1.7] text-body">{d.draft}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title="작성한 초안이 없어요" description="AI 지원 도우미에서 문항을 입력하면 내 경험을 근거로 초안을 만들어 드려요." />
              )}
            </div>
          )}
        </div>

        {/* 사이드바 */}
        <aside className="flex flex-col gap-4">
          <Panel>
            <h3 className="t-support mb-3">지원 상태</h3>
            <Select value={job.status} onChange={(e) => setStatus(e.target.value as ApplicationStatus)}>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Field label="지원일">
                <Input
                  type="date"
                  value={job.appliedAt ? job.appliedAt.slice(0, 10) : ""}
                  onChange={(e) => updateJob(job.id, { appliedAt: e.target.value ? new Date(e.target.value + "T09:00:00").toISOString() : null })}
                  className="h-10 px-2.5 text-[14px]"
                />
              </Field>
              <Field label="결과 메모">
                <Input value={job.result} onChange={(e) => updateJob(job.id, { result: e.target.value })} placeholder="예: 서류 합격" className="h-10 px-2.5 text-[14px]" />
              </Field>
            </div>
          </Panel>

          <Panel>
            <h3 className="t-support mb-3">제출 문서</h3>
            <SubmitDocs job={job} />
          </Panel>

          <Panel>
            <h3 className="t-support mb-3">면접 · 일정</h3>
            {job.schedules.length > 0 && (
              <ul className="mb-3 flex flex-col gap-2">
                {[...job.schedules]
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((s) => (
                    <li key={s.id} className="flex items-center gap-2 rounded-control bg-subtle px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold text-heading">{s.title}</p>
                        <p className="t-caption">{formatDate(s.date, true)}</p>
                      </div>
                      <button
                        type="button"
                        aria-label="일정 삭제"
                        onClick={() => updateJob(job.id, { schedules: job.schedules.filter((x) => x.id !== s.id) })}
                        className="rounded-full p-1 text-secondary hover:text-heading"
                      >
                        <X size={15} />
                      </button>
                    </li>
                  ))}
              </ul>
            )}
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!sched.title.trim() || !sched.date) return;
                updateJob(job.id, {
                  schedules: [...job.schedules, { id: uid(), title: sched.title.trim(), date: sched.date }],
                  status: ["관심 공고", "지원 예정", "지원 완료", "서류 합격"].includes(job.status) && /면접/.test(sched.title) ? "면접 진행" : job.status,
                });
                setSched({ title: "", date: "" });
              }}
            >
              <Input value={sched.title} onChange={(e) => setSched({ ...sched, title: e.target.value })} placeholder="예: 1차 면접" className="h-10 text-[14px]" />
              <div className="flex gap-2">
                <Input type="datetime-local" value={sched.date} onChange={(e) => setSched({ ...sched, date: e.target.value })} className="h-10 px-2.5 text-[14px]" />
                <Button type="submit" size="sm" className="h-10" aria-label="일정 추가" disabled={!sched.title.trim() || !sched.date}>
                  <CalendarPlus size={16} />
                </Button>
              </div>
            </form>
          </Panel>

          <Panel>
            <h3 className="t-support mb-3">메모</h3>
            <Textarea value={memo} onChange={(e) => setMemo(e.target.value)} onBlur={() => memo !== job.memo && updateJob(job.id, { memo })} placeholder="공고별 메모를 남겨 보세요." className="min-h-28 text-[14px]" />
            <p className="t-caption mt-1.5">입력을 마치면 자동으로 저장돼요.</p>
          </Panel>

          <button
            type="button"
            onClick={() => {
              if (confirm("이 공고를 삭제할까요? 연결된 자기소개서 초안도 함께 삭제돼요.")) {
                deleteJob(job.id);
                router.push("/jobs");
              }
            }}
            className="flex items-center justify-center gap-1.5 py-2 text-[14px] text-secondary hover:text-danger"
          >
            <Trash2 size={15} /> 공고 삭제
          </button>
        </aside>
      </div>
    </div>
  );
}
