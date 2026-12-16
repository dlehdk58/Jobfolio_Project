"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bookmark, LayoutGrid, List, Plus, RotateCcw, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { APPLICATION_STATUSES, COMPANY_TYPES, INDUSTRIES, SOURCES, type Job } from "@/lib/types";
import { cn, daysLeft, formatDate } from "@/lib/utils";
import { Button, EmptyState, FilterButton, PageHeader } from "@/components/ui";
import { FilterMenu } from "@/components/filter-menu";
import { CompanyThumb, DdayText, JobCard, StatusLabel } from "@/components/job-card";
import Link from "next/link";

type Sort = "deadline" | "latest";

function countBy<T extends string>(jobs: Job[], key: keyof Job) {
  const out: Partial<Record<T, number>> = {};
  for (const j of jobs) {
    const k = j[key] as T;
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

export default function JobsPage() {
  const { state } = useStore();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [types, setTypes] = useState<(typeof COMPANY_TYPES)[number][]>([]);
  const [industries, setIndustries] = useState<(typeof INDUSTRIES)[number][]>([]);
  const [sources, setSources] = useState<(typeof SOURCES)[number][]>([]);
  const [statuses, setStatuses] = useState<(typeof APPLICATION_STATUSES)[number][]>([]);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [hideClosed, setHideClosed] = useState(false);
  const [sort, setSort] = useState<Sort>(params.get("sort") === "deadline" ? "deadline" : "latest");
  const [view, setView] = useState<"grid" | "list">("grid");

  const jobs = state.jobs;
  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const list = jobs.filter((j) => {
      if (kw && ![j.company, j.position, j.title].some((v) => v.toLowerCase().includes(kw))) return false;
      if (types.length && !types.includes(j.companyType)) return false;
      if (industries.length && !industries.includes(j.industry)) return false;
      if (sources.length && !sources.includes(j.source)) return false;
      if (statuses.length && !statuses.includes(j.status)) return false;
      if (onlyBookmarked && !j.bookmarked) return false;
      if (hideClosed) {
        const d = daysLeft(j.deadline);
        if (d !== null && d < 0) return false;
      }
      return true;
    });
    return list.sort((a, b) => {
      if (sort === "latest") return b.createdAt.localeCompare(a.createdAt);
      // 마감 임박순: 지난 마감 → 맨 뒤, 상시채용 → 그 앞
      const da = daysLeft(a.deadline);
      const db = daysLeft(b.deadline);
      const rank = (d: number | null) => (d === null ? 10_000 : d < 0 ? 20_000 - d : d);
      return rank(da) - rank(db);
    });
  }, [jobs, q, types, industries, sources, statuses, onlyBookmarked, hideClosed, sort]);

  const anyFilter = q || types.length || industries.length || sources.length || statuses.length || onlyBookmarked || hideClosed;
  const reset = () => {
    setQ("");
    setTypes([]);
    setIndustries([]);
    setSources([]);
    setStatuses([]);
    setOnlyBookmarked(false);
    setHideClosed(false);
  };

  return (
    <div>
      <PageHeader
        title="채용공고"
        description="여러 플랫폼에서 찾은 공고를 한곳에서 비교하고 관리하세요."
        actions={
          <Button href="/jobs/new" variant="primary" icon={<Plus size={18} />}>
            공고 등록
          </Button>
        }
      />

      {/* 검색 + 필터 바 */}
      <div className="sticky top-[60px] z-20 -mx-1 bg-white px-1 pb-4 pt-1">
        <div className="flex items-center gap-2">
          <div className="relative w-[360px]">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="기업명, 직무명, 공고명 검색"
              aria-label="공고 검색"
              className="h-11 w-full rounded-control bg-subtle pl-10 pr-3.5 text-[15px] text-heading outline-none placeholder:text-[#b4b5b8] focus:bg-white focus:shadow-line-primary"
            />
          </div>
          <div className="mx-1 h-6 w-px bg-hairline" />
          <FilterMenu label="기업 형태" options={COMPANY_TYPES} value={types} onChange={setTypes} counts={countBy(jobs, "companyType")} />
          <FilterMenu label="산업" options={INDUSTRIES} value={industries} onChange={setIndustries} counts={countBy(jobs, "industry")} />
          <FilterMenu label="플랫폼" options={SOURCES} value={sources} onChange={setSources} counts={countBy(jobs, "source")} />
          <FilterMenu label="지원 상태" options={APPLICATION_STATUSES} value={statuses} onChange={setStatuses} counts={countBy(jobs, "status")} />
          <FilterButton active={onlyBookmarked} onClick={() => setOnlyBookmarked((v) => !v)}>
            <Bookmark size={15} /> 북마크
          </FilterButton>
          <FilterButton active={hideClosed} onClick={() => setHideClosed((v) => !v)}>
            마감 제외
          </FilterButton>
          {anyFilter ? (
            <button type="button" onClick={reset} className="ml-1 flex items-center gap-1 text-[14px] text-secondary hover:text-heading">
              <RotateCcw size={14} /> 초기화
            </button>
          ) : null}
        </div>
      </div>

      <div className="mb-5 mt-2 flex items-center justify-between">
        <p className="text-[15px] text-body">
          총 <b className="text-heading">{filtered.length}</b>개 공고
        </p>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-[14px]">
            {(["deadline", "latest"] as const).map((s) => (
              <button key={s} type="button" onClick={() => setSort(s)} className={cn(sort === s ? "font-semibold text-heading" : "text-secondary hover:text-heading")}>
                {s === "deadline" ? "마감 임박순" : "최신 등록순"}
              </button>
            ))}
          </div>
          <div className="flex rounded-control p-0.5 shadow-line">
            <button type="button" aria-label="카드 보기" onClick={() => setView("grid")} className={cn("rounded-[6px] p-1.5", view === "grid" ? "bg-subtle text-heading" : "text-secondary")}>
              <LayoutGrid size={16} />
            </button>
            <button type="button" aria-label="목록 보기" onClick={() => setView("list")} className={cn("rounded-[6px] p-1.5", view === "list" ? "bg-subtle text-heading" : "text-secondary")}>
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        jobs.length === 0 ? (
          <EmptyState title="아직 등록한 공고가 없어요" description="관심 있는 채용공고의 URL을 등록해 보세요." action={<Button href="/jobs/new" variant="primary">공고 등록하기</Button>} />
        ) : (
          <EmptyState title="조건에 맞는 공고가 없어요" description="필터를 줄이거나 검색어를 바꿔 보세요." action={<Button onClick={reset}>필터 초기화</Button>} />
        )
      ) : view === "grid" ? (
        <div className="grid grid-cols-4 gap-x-5 gap-y-10">
          {filtered.map((j) => (
            <JobCard key={j.id} job={j} />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-card shadow-line">
          <table className="w-full text-left">
            <thead className="bg-subtle text-[13px] text-secondary">
              <tr>
                <th className="px-5 py-3 font-medium">기업 · 직무</th>
                <th className="px-3 py-3 font-medium">기업 형태</th>
                <th className="px-3 py-3 font-medium">산업</th>
                <th className="px-3 py-3 font-medium">플랫폼</th>
                <th className="px-3 py-3 font-medium">마감일</th>
                <th className="px-5 py-3 font-medium">상태</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((j) => (
                <tr key={j.id} className="border-t border-hairline hover:bg-[#fbfbfb]">
                  <td className="px-5 py-3">
                    <Link href={`/jobs/${j.id}`} className="flex items-center gap-3">
                      <CompanyThumb company={j.company} size="sm" className="h-9 w-9 text-[13px]" />
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-heading">{j.position || j.title}</span>
                        <span className="t-caption">{j.company}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-[14px]">{j.companyType}</td>
                  <td className="px-3 py-3 text-[14px]">{j.industry}</td>
                  <td className="px-3 py-3 text-[14px]">{j.source}</td>
                  <td className="px-3 py-3 text-[14px]">
                    <span className="mr-2">{j.deadline ? formatDate(j.deadline) : "-"}</span>
                    <DdayText deadline={j.deadline} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusLabel status={j.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
