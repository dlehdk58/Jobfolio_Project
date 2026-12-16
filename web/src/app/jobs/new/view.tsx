"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ExternalLink, Link2, PenLine } from "lucide-react";
import { useStore } from "@/lib/store";
import { postJson } from "@/lib/api";
import { detectSource, normalizeUrl } from "@/lib/utils";
import type { Job } from "@/lib/types";
import { Button, Notice, PageHeader, Panel, Spinner } from "@/components/ui";
import { JobFields, type JobDraft } from "@/components/job-fields";
import { CompanyThumb, DdayText } from "@/components/job-card";

type ExtractRes =
  | {
      ok: true;
      url: string;
      source: Job["source"];
      mode: "ai" | "fallback";
      reason?: string;
      data: {
        company: string;
        position: string;
        title: string;
        deadline: string | null;
        jd: string;
        company_type: Job["companyType"];
        industry: Job["industry"];
        classification_reason: string;
      };
    }
  | { ok: false; url: string; source: Job["source"]; message: string; partial?: { title?: string; company?: string } };

const EMPTY: JobDraft = {
  url: "",
  source: "기타",
  company: "",
  position: "",
  title: "",
  deadline: "",
  jd: "",
  companyType: "기타 / 미확인",
  industry: "기타 / 미확인",
  classificationReason: "",
  memo: "",
  status: "관심 공고",
};

export default function NewJobPage() {
  const { addJob, findJobByUrl, consumeAI } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [url, setUrl] = useState(params.get("url") ?? "");
  const [step, setStep] = useState<"url" | "form">("url");
  const [draft, setDraft] = useState<JobDraft>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ tone: "info" | "warn" | "error"; text: string } | null>(null);
  const [dup, setDup] = useState<Job | null>(null);
  const autoRan = useRef(false);

  async function fetchJob(raw: string) {
    setNotice(null);
    setDup(null);
    const norm = normalizeUrl(raw);
    if (!norm) {
      setNotice({ tone: "error", text: "http:// 또는 https://로 시작하는 올바른 URL을 입력해주세요." });
      return;
    }
    const existing = findJobByUrl(norm);
    if (existing) {
      setDup(existing);
      return;
    }
    setLoading(true);
    try {
      const r = await postJson<ExtractRes>("/api/jobs/extract", { url: norm });
      if (r.ok) {
        // AI 이용량은 공고 내용 추출에 성공했을 때만 차감한다.
        const aiOk = r.mode === "ai" ? consumeAI() : true;
        setDraft({
          ...EMPTY,
          url: r.url,
          source: r.source,
          company: r.data.company,
          position: r.data.position,
          title: r.data.title,
          deadline: r.data.deadline,
          jd: r.data.jd,
          companyType: r.data.company_type,
          industry: r.data.industry,
          classificationReason: r.data.classification_reason,
        });
        setNotice(
          r.mode === "ai"
            ? { tone: "info", text: "공고 정보를 불러왔어요. 저장하기 전에 내용을 확인하고 필요하면 수정해주세요." }
            : { tone: "warn", text: `${r.reason ?? "AI 미연결"} · 페이지에서 찾은 정보만 채웠어요. 비어 있는 항목을 직접 입력해주세요.` },
        );
        if (!aiOk) setNotice({ tone: "warn", text: "이번 달 AI 이용량을 모두 사용했어요. 추출된 정보를 꼼꼼히 확인해주세요." });
      } else {
        setDraft({ ...EMPTY, url: r.url, source: r.source, title: r.partial?.title ?? "", company: r.partial?.company ?? "" });
        setNotice({ tone: "warn", text: `${r.message} 아래에서 직접 입력해주세요.` });
      }
      setStep("form");
    } catch (e) {
      setNotice({ tone: "error", text: e instanceof Error ? e.message : "공고를 불러오지 못했어요." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    const initial = params.get("url");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initial) fetchJob(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function manual() {
    const norm = normalizeUrl(url);
    setDraft({ ...EMPTY, url: norm ?? "", source: norm ? detectSource(norm) : "기타" });
    setNotice(null);
    setStep("form");
  }

  function save() {
    if (!draft.company.trim() || !(draft.position.trim() || draft.title.trim())) {
      setNotice({ tone: "error", text: "기업명과 직무명은 꼭 입력해주세요." });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const norm = draft.url ? normalizeUrl(draft.url) : "";
    if (norm && findJobByUrl(norm)) {
      setDup(findJobByUrl(norm) ?? null);
      return;
    }
    const job = addJob({
      ...draft,
      url: norm ?? "",
      deadline: draft.deadline || null,
      appliedAt: null,
      bookmarked: false,
      linkedVersionIds: [],
      submission: null,
      schedules: [],
      result: "",
      analysis: null,
      match: null,
    });
    router.push(`/jobs/${job.id}?created=1`);
  }

  return (
    <div>
      <PageHeader title="채용공고 등록" description="URL을 입력하면 공고 정보를 불러오고, 등록 전에 미리 확인할 수 있어요." />

      <div className="grid grid-cols-[1fr_340px] gap-10">
        <div className="flex flex-col gap-6">
          <Panel>
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[12px] font-bold text-white">1</span>
              <h2 className="t-support">채용공고 URL</h2>
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                fetchJob(url);
              }}
            >
              <div className="relative flex-1">
                <Link2 size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary" />
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://"
                  aria-label="채용공고 URL"
                  className="h-12 w-full rounded-card bg-white pl-10 pr-3.5 text-[15px] text-heading shadow-line outline-none focus:shadow-line-primary"
                />
              </div>
              <Button type="submit" variant="primary" size="lg" disabled={loading || !url.trim()} icon={loading ? <Spinner /> : undefined}>
                {loading ? "불러오는 중" : "정보 불러오기"}
              </Button>
            </form>
            <div className="mt-3 flex items-center justify-between">
              <p className="t-caption">사람인 · 잡코리아 · 원티드 · 링커리어 · 기업 채용 페이지 등 공개된 공고를 지원해요.</p>
              {step === "url" && (
                <button type="button" onClick={manual} className="flex items-center gap-1 text-[13px] font-medium text-secondary hover:text-heading">
                  <PenLine size={14} /> 직접 입력하기
                </button>
              )}
            </div>
            {dup && (
              <div className="mt-4">
                <Notice tone="warn">
                  이미 등록한 공고예요.{" "}
                  <Link href={`/jobs/${dup.id}`} className="font-semibold underline">
                    {dup.company} · {dup.position || dup.title}
                  </Link>{" "}
                  상세로 이동해 확인하세요.
                </Notice>
              </div>
            )}
            {notice && step === "url" && (
              <div className="mt-4">
                <Notice tone={notice.tone}>{notice.text}</Notice>
              </div>
            )}
          </Panel>

          {step === "form" && (
            <Panel>
              <div className="mb-5 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[12px] font-bold text-white">2</span>
                <h2 className="t-support">공고 정보 확인 및 수정</h2>
              </div>
              {notice && (
                <div className="mb-5">
                  <Notice tone={notice.tone}>{notice.text}</Notice>
                </div>
              )}
              <JobFields value={draft} onChange={setDraft} />
              <div className="mt-7 flex justify-end gap-2 border-t border-hairline pt-5">
                <Button onClick={() => router.back()}>취소</Button>
                <Button variant="primary" onClick={save} icon={<CheckCircle2 size={18} />}>
                  공고 저장
                </Button>
              </div>
            </Panel>
          )}
        </div>

        <aside className="sticky top-[84px] flex h-fit flex-col gap-4">
          <p className="t-caption">미리보기</p>
          <div className="rounded-card p-4 shadow-line">
            <div className="card-media aspect-[3/2]">
              <CompanyThumb company={draft.company} industry={draft.industry} />
            </div>
            <div className="px-1.5 pt-3">
              <p className="t-subtitle">{draft.position || draft.title || "직무명"}</p>
              <p className="text-[14px] text-body">{draft.company || "기업명"}</p>
              <p className="t-caption mt-0.5">
                {draft.companyType} · {draft.source}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="t-caption">{draft.industry}</span>
                <DdayText deadline={draft.deadline === "" ? null : draft.deadline} />
              </div>
            </div>
          </div>
          {draft.url && (
            <a href={draft.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 truncate text-[13px] text-secondary hover:text-primary">
              <ExternalLink size={14} className="shrink-0" /> <span className="truncate">원본 공고 보기</span>
            </a>
          )}
          <div className="rounded-card bg-subtle p-5 text-[13px] leading-[1.7] text-secondary">
            <p className="mb-1 font-semibold text-heading">이렇게 처리돼요</p>
            <ol className="list-decimal pl-4">
              <li>URL 형식과 중복 여부를 확인해요.</li>
              <li>공개된 페이지에서 공고 정보를 추출해요.</li>
              <li>AI가 기업 형태와 산업을 분류해요.</li>
              <li>확인 후 저장하면 대시보드에 반영돼요.</li>
            </ol>
            <p className="mt-2">공고 원문은 재배포하지 않고 원본 링크로 연결해요.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
