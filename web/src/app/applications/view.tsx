"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, FileCheck2, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { APPLICATION_STATUSES, type ApplicationStatus, type Job } from "@/lib/types";
import { cn, formatDate, nowISO } from "@/lib/utils";
import { Button, PageHeader } from "@/components/ui";
import { CompanyThumb, DdayText } from "@/components/job-card";

const COLUMN_HINT: Partial<Record<ApplicationStatus, string>> = {
  "관심 공고": "저장만 해둔 공고",
  "지원 예정": "지원 서류 준비 중",
  "지원 완료": "결과 기다리는 중",
};

export default function ApplicationsPage() {
  const { state, updateJob } = useStore();
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<ApplicationStatus | null>(null);

  const columns = useMemo(() => {
    const map = new Map<ApplicationStatus, Job[]>(APPLICATION_STATUSES.map((s) => [s, []]));
    for (const j of state.jobs) map.get(j.status)?.push(j);
    for (const list of map.values()) list.sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999"));
    return map;
  }, [state.jobs]);

  function move(id: string, status: ApplicationStatus) {
    const job = state.jobs.find((j) => j.id === id);
    if (!job || job.status === status) return;
    const needsApplied = !["관심 공고", "지원 예정", "지원 포기"].includes(status);
    updateJob(id, { status, appliedAt: needsApplied && !job.appliedAt ? nowISO() : job.appliedAt });
  }

  const total = state.jobs.length;
  const applied = state.jobs.filter((j) => j.appliedAt).length;
  const passed = state.jobs.filter((j) => ["서류 합격", "면접 진행", "최종 합격"].includes(j.status)).length;

  return (
    <div>
      <PageHeader
        title="지원 현황"
        description="카드를 끌어서 다른 단계로 옮기면 지원 상태가 바뀌어요."
        actions={
          <Button href="/jobs/new" variant="primary" icon={<Plus size={18} />}>
            공고 등록
          </Button>
        }
      />

      <div className="mb-6 flex gap-8 text-[14px]">
        <p className="text-secondary">
          전체 <b className="ml-1 text-[16px] text-heading">{total}</b>
        </p>
        <p className="text-secondary">
          지원 <b className="ml-1 text-[16px] text-heading">{applied}</b>
        </p>
        <p className="text-secondary">
          서류 통과율{" "}
          <b className="ml-1 text-[16px] text-heading">{applied ? Math.round((passed / applied) * 100) : 0}%</b>
        </p>
      </div>

      <div className="scrollbar-thin -mx-1 flex gap-3 overflow-x-auto px-1 pb-4">
        {APPLICATION_STATUSES.map((status) => {
          const list = columns.get(status) ?? [];
          return (
            <section
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(status);
              }}
              onDragLeave={() => setOver((o) => (o === status ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain") || dragId;
                if (id) move(id, status);
                setOver(null);
                setDragId(null);
              }}
              className={cn(
                "flex min-h-[560px] w-[264px] shrink-0 flex-col rounded-card bg-subtle p-2.5 transition-shadow",
                over === status && "shadow-line-primary bg-primary-soft",
              )}
              aria-label={`${status} ${list.length}건`}
            >
              <div className="flex items-baseline gap-1.5 px-1.5 pb-3 pt-1.5">
                <h2 className="text-[15px] font-semibold text-heading">{status}</h2>
                <span className="text-[14px] font-semibold text-primary">{list.length}</span>
                {COLUMN_HINT[status] && <span className="t-caption ml-auto">{COLUMN_HINT[status]}</span>}
              </div>
              <div className="flex flex-col gap-2">
                {list.map((j) => {
                  const next = [...j.schedules].filter((s) => new Date(s.date) >= new Date()).sort((a, b) => a.date.localeCompare(b.date))[0];
                  return (
                    <article
                      key={j.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", j.id);
                        e.dataTransfer.effectAllowed = "move";
                        setDragId(j.id);
                      }}
                      onDragEnd={() => setDragId(null)}
                      className={cn("cursor-grab rounded-card bg-white p-3.5 shadow-line active:cursor-grabbing", dragId === j.id && "opacity-40")}
                    >
                      <Link href={`/jobs/${j.id}`} className="block" draggable={false}>
                        <div className="flex items-center gap-2.5">
                          <CompanyThumb company={j.company} size="sm" className="h-8 w-8 rounded-[8px] text-[13px]" />
                          <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-body">{j.company}</p>
                          <DdayText deadline={j.deadline} className="text-[12px]" />
                        </div>
                        <p className="mt-2 line-clamp-2 text-[15px] font-semibold leading-[1.45] text-heading">{j.position || j.title}</p>
                        <div className="mt-2.5 flex flex-col gap-1">
                          {next && (
                            <p className="flex items-center gap-1 text-[12px] font-medium text-primary">
                              <CalendarClock size={13} /> {next.title} · {formatDate(next.date, true).slice(5)}
                            </p>
                          )}
                          {j.submission ? (
                            <p className="flex items-center gap-1 text-[12px] text-secondary">
                              <FileCheck2 size={13} /> 제출 문서 {j.submission.documents.length}개 확정
                            </p>
                          ) : j.linkedVersionIds.length ? (
                            <p className="flex items-center gap-1 text-[12px] text-secondary">
                              <FileCheck2 size={13} /> 연결 문서 {j.linkedVersionIds.length}개
                            </p>
                          ) : null}
                          {j.result && <p className="text-[12px] text-secondary">{j.result}</p>}
                        </div>
                      </Link>
                      <label className="sr-only" htmlFor={`st-${j.id}`}>
                        상태 변경
                      </label>
                      <select
                        id={`st-${j.id}`}
                        value={j.status}
                        onChange={(e) => move(j.id, e.target.value as ApplicationStatus)}
                        className="mt-2.5 h-7 w-full cursor-pointer rounded-[6px] bg-subtle px-2 text-[12px] text-secondary outline-none"
                      >
                        {APPLICATION_STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </article>
                  );
                })}
                {list.length === 0 && <p className="px-1.5 py-6 text-center text-[13px] text-[#b4b5b8]">여기로 카드를 옮겨 보세요</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
