"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, Link2, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { APPLICATION_STATUSES } from "@/lib/types";
import { addDays, daysLeft, formatDate, isActiveStatus } from "@/lib/utils";
import { Button, EmptyState, Panel, SectionHeader } from "@/components/ui";
import { JobCard, JobRow } from "@/components/job-card";

export default function Dashboard() {
  const { state } = useStore();
  const router = useRouter();
  const [url, setUrl] = useState("");
  const { jobs, documents, experiences, profile } = state;

  const stats = useMemo(() => {
    const by = (s: string[]) => jobs.filter((j) => s.includes(j.status)).length;
    return [
      { label: "등록 공고", value: jobs.length, href: "/jobs" },
      { label: "지원 예정", value: by(["관심 공고", "지원 예정"]), href: "/applications" },
      { label: "지원 완료", value: by(["지원 완료"]), href: "/applications" },
      { label: "서류 합격·면접", value: by(["서류 합격", "면접 진행"]), href: "/applications" },
      { label: "최종 합격", value: by(["최종 합격"]), href: "/applications" },
    ];
  }, [jobs]);

  const urgent = useMemo(
    () =>
      jobs
        .filter((j) => isActiveStatus(j) && !["지원 완료", "서류 합격", "면접 진행"].includes(j.status))
        .filter((j) => {
          const d = daysLeft(j.deadline);
          return d !== null && d >= 0 && d <= 7;
        })
        .sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? "")),
    [jobs],
  );

  const recent = useMemo(() => [...jobs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4), [jobs]);

  const weekEvents = useMemo(() => {
    const now = new Date();
    const end = addDays(now, 7);
    const items: { date: string; label: string; sub: string; href: string; kind: "면접" | "마감" }[] = [];
    for (const j of jobs) {
      for (const s of j.schedules) {
        const t = new Date(s.date);
        if (t >= addDays(now, -1) && t <= end) items.push({ date: s.date, label: s.title, sub: j.company, href: `/jobs/${j.id}`, kind: "면접" });
      }
      const d = daysLeft(j.deadline);
      if (d !== null && d >= 0 && d <= 7 && isActiveStatus(j)) items.push({ date: j.deadline!, label: `${j.position || j.title} 마감`, sub: j.company, href: `/jobs/${j.id}`, kind: "마감" });
    }
    return items.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
  }, [jobs]);

  const recentDocs = useMemo(() => [...documents].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3), [documents]);
  const pipeline = APPLICATION_STATUSES.slice(0, 6).map((s) => ({ s, n: jobs.filter((j) => j.status === s).length }));
  const maxN = Math.max(1, ...pipeline.map((p) => p.n));
  const unverified = experiences.filter((e) => !e.verified).length;

  return (
    <div>
      {/* Hero: 빠른 공고 등록 */}
      <section className="mt-8 flex items-center gap-10 rounded-menu bg-subtle px-10 py-9">
        <div className="flex-1">
          <p className="text-[14px] font-semibold text-primary">Your Career, Organized.</p>
          <h1 className="t-page mt-1.5">
            {profile.name ? `${profile.name}님, ` : ""}오늘도 한 걸음 더 가까워져요
          </h1>
          <p className="mt-1.5 text-[15px] text-secondary">채용공고 URL만 붙여넣으면 기업명·직무·마감일·JD를 정리하고 기업 형태와 산업까지 분류해 드려요.</p>
        </div>
        <form
          className="flex w-[520px] items-center gap-2 rounded-card bg-white p-2 shadow-line"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/jobs/new${url ? `?url=${encodeURIComponent(url)}` : ""}`);
          }}
        >
          <Link2 size={18} className="ml-2.5 shrink-0 text-secondary" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="채용공고 URL을 붙여넣으세요"
            className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-heading outline-none placeholder:text-[#b4b5b8]"
            aria-label="채용공고 URL"
          />
          <Button type="submit" variant="primary" size="md">
            공고 불러오기
          </Button>
        </form>
      </section>

      {/* KPI */}
      <section className="mt-8 grid grid-cols-5 gap-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="state-layer rounded-card px-6 py-5 shadow-line">
            <p className="text-[14px] text-secondary">{s.label}</p>
            <p className="mt-1 text-[30px] font-bold tracking-[-0.6px] text-heading">{s.value}</p>
          </Link>
        ))}
      </section>

      <div className="mt-12 grid grid-cols-[1fr_360px] gap-10">
        <div className="min-w-0">
          <SectionHeader
            title="마감 임박 공고"
            count={urgent.length}
            action={
              <Link href="/jobs?sort=deadline" className="flex items-center gap-0.5 text-[14px] text-secondary hover:text-heading">
                전체 보기 <ArrowRight size={14} />
              </Link>
            }
          />
          {urgent.length ? (
            <div className="grid grid-cols-2 gap-x-8">
              {urgent.slice(0, 6).map((j) => (
                <JobRow key={j.id} job={j} />
              ))}
            </div>
          ) : (
            <EmptyState title="7일 안에 마감되는 공고가 없어요" description="지원 예정 공고의 마감일이 다가오면 여기에 모아 보여드려요." />
          )}

          <div className="mt-14">
            <SectionHeader
              title="최근 등록한 공고"
              action={
                <Link href="/jobs" className="flex items-center gap-0.5 text-[14px] text-secondary hover:text-heading">
                  전체 보기 <ArrowRight size={14} />
                </Link>
              }
            />
            {recent.length ? (
              <div className="grid grid-cols-4 gap-x-5 gap-y-8">
                {recent.map((j) => (
                  <JobCard key={j.id} job={j} />
                ))}
              </div>
            ) : (
              <EmptyState title="아직 등록한 공고가 없어요" action={<Button href="/jobs/new" variant="primary">첫 공고 등록하기</Button>} />
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-5">
          <Panel>
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays size={18} className="text-heading" />
              <h3 className="t-support">이번 주 일정</h3>
            </div>
            {weekEvents.length ? (
              <ul className="flex flex-col">
                {weekEvents.map((e, i) => (
                  <li key={i}>
                    <Link href={e.href} className="state-layer -mx-2 flex items-start gap-3 rounded-control px-2 py-2.5">
                      <div className="w-12 shrink-0 text-center">
                        <p className="text-[12px] font-medium text-secondary">{formatDate(e.date).slice(5)}</p>
                        <p className={e.kind === "마감" ? "text-[12px] font-semibold text-danger" : "text-[12px] font-semibold text-primary"}>{e.kind}</p>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-heading">{e.label}</p>
                        <p className="t-caption truncate">
                          {e.sub}
                          {e.kind === "면접" && ` · ${formatDate(e.date, true).slice(11)}`}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-[14px] text-secondary">7일 안에 예정된 일정이 없어요.</p>
            )}
          </Panel>

          <Panel>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="t-support">지원 파이프라인</h3>
              <Link href="/applications" className="text-[13px] text-secondary hover:text-heading">
                보드 열기
              </Link>
            </div>
            <ul className="flex flex-col gap-2.5">
              {pipeline.map(({ s, n }) => (
                <li key={s} className="flex items-center gap-3">
                  <span className="w-[68px] shrink-0 text-[13px] text-body">{s}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-subtle">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(n / maxN) * 100}%`, opacity: n ? 1 : 0 }} />
                  </div>
                  <span className="w-5 text-right text-[13px] font-semibold text-heading">{n}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="t-support">최근 수정한 문서</h3>
              <Link href="/documents" className="text-[13px] text-secondary hover:text-heading">
                라이브러리
              </Link>
            </div>
            {recentDocs.length ? (
              <ul className="flex flex-col gap-1">
                {recentDocs.map((d) => (
                  <li key={d.id} className="flex items-center gap-2.5 py-1.5">
                    <FileText size={16} className="shrink-0 text-secondary" />
                    <span className="truncate text-[14px] text-heading">{d.title}</span>
                    <span className="t-caption ml-auto shrink-0">v{Math.max(...d.versions.map((v) => v.version), 0)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-secondary">업로드한 문서가 없어요.</p>
            )}
          </Panel>

          {unverified > 0 && (
            <Link href="/experiences" className="state-layer flex items-center gap-3 rounded-card bg-primary-soft px-5 py-4">
              <Sparkles size={18} className="shrink-0 text-primary" />
              <span className="text-[14px] text-[#1f4fa8]">
                검토를 기다리는 경험이 <b>{unverified}개</b> 있어요. 확정한 경험만 AI 지원 준비에 사용돼요.
              </span>
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
