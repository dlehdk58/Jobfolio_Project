"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import type { ApplicationStatus, Job } from "@/lib/types";
import { cn, daysLeft, ddayLabel, tintFor } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { Label } from "./ui";

export function CompanyThumb({ company, industry, className, size = "lg" }: { company: string; industry?: string; className?: string; size?: "lg" | "sm" }) {
  const [bg, fg] = tintFor(company || "?");
  if (size === "sm") {
    return (
      <div className={cn("flex shrink-0 items-center justify-center rounded-[10px] text-[15px] font-bold", className)} style={{ background: bg, color: fg }}>
        {(company || "?").slice(0, 1)}
      </div>
    );
  }
  return (
    <div className={cn("relative flex h-full w-full flex-col justify-between p-4", className)} style={{ background: bg }}>
      <span className="text-[12px] font-semibold tracking-[0.3px]" style={{ color: fg, opacity: 0.75 }}>
        {industry && industry !== "기타 / 미확인" ? industry : ""}
      </span>
      <span className="text-[22px] font-bold leading-tight tracking-[-0.5px]" style={{ color: fg }}>
        {company || "기업명 미입력"}
      </span>
    </div>
  );
}

export function DdayText({ deadline, className }: { deadline: string | null; className?: string }) {
  const d = daysLeft(deadline);
  const urgent = d !== null && d >= 0 && d <= 3;
  const closed = d !== null && d < 0;
  return (
    <span className={cn("text-[13px] font-semibold", urgent ? "text-danger" : closed ? "text-[#b4b5b8]" : "text-secondary", className)}>
      {ddayLabel(deadline)}
    </span>
  );
}

const STATUS_TONE: Record<ApplicationStatus, "gray" | "blue" | "red" | "green"> = {
  "관심 공고": "gray",
  "지원 예정": "blue",
  "지원 완료": "blue",
  "서류 합격": "green",
  "면접 진행": "green",
  "최종 합격": "green",
  불합격: "red",
  "지원 포기": "gray",
};

export function StatusLabel({ status }: { status: ApplicationStatus }) {
  return <Label tone={STATUS_TONE[status]}>{status}</Label>;
}

/** 세로형 공고 카드 (그리드용) */
export function JobCard({ job }: { job: Job }) {
  const { updateJob } = useStore();
  return (
    <div className="group relative">
      <Link href={`/jobs/${job.id}`} className="block rounded-card">
        <div className="card-media aspect-[3/2] w-full">
          <CompanyThumb company={job.company} industry={job.industry} />
        </div>
        <div className="flex flex-col gap-0.5 px-1.5 pt-2.5">
          <p className="t-subtitle line-clamp-2">{job.position || job.title}</p>
          <p className="text-[14px] text-body">{job.company}</p>
          <p className="t-caption">
            {job.companyType} · {job.source}
          </p>
          <div className="mt-2 flex items-center gap-1.5">
            <StatusLabel status={job.status} />
            <DdayText deadline={job.deadline} className="ml-auto" />
          </div>
        </div>
      </Link>
      <button
        type="button"
        aria-label={job.bookmarked ? "북마크 해제" : "북마크"}
        aria-pressed={job.bookmarked}
        onClick={() => updateJob(job.id, { bookmarked: !job.bookmarked })}
        className={cn(
          "absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full transition-opacity",
          job.bookmarked ? "text-primary opacity-100" : "text-white opacity-0 drop-shadow group-hover:opacity-100 focus-visible:opacity-100",
        )}
      >
        <Bookmark size={22} fill={job.bookmarked ? "currentColor" : "rgba(0,0,0,0.2)"} />
      </button>
    </div>
  );
}

/** 가로형 미니 카드 (대시보드 리스트용) */
export function JobRow({ job, right }: { job: Job; right?: React.ReactNode }) {
  return (
    <Link href={`/jobs/${job.id}`} className="group state-layer -mx-3 flex items-center gap-3.5 rounded-card px-3 py-2.5">
      <CompanyThumb company={job.company} size="sm" className="h-11 w-11" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-heading">{job.position || job.title}</p>
        <p className="t-caption mt-0.5 truncate">
          {job.company} · {job.industry}
        </p>
      </div>
      {right ?? <DdayText deadline={job.deadline} />}
    </Link>
  );
}
