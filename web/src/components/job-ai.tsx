"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Target, TriangleAlert } from "lucide-react";
import type { Experience, JDAnalysis, Job, MatchResult } from "@/lib/types";
import { postJson, type ApiOut } from "@/lib/api";
import { useStore } from "@/lib/store";
import { formatDate, nowISO } from "@/lib/utils";
import { Button, EmptyState, Label, Notice, Spinner } from "./ui";

export function toExpLite(e: Experience) {
  return { id: e.id, name: e.name, role: e.role, tasks: e.tasks, skills: e.skills, achievements: e.achievements, evidence: e.evidence };
}

function useAICall() {
  const { consumeAI } = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: "info" | "warn" | "error"; text: string } | null>(null);
  async function run<T>(key: string, path: string, body: unknown): Promise<ApiOut<T> | null> {
    if (!consumeAI()) {
      setMsg({ tone: "warn", text: "이번 달 AI 이용량을 모두 사용했어요. Premium으로 업그레이드하면 더 많이 쓸 수 있어요." });
      return null;
    }
    setBusy(key);
    setMsg(null);
    try {
      const r = await postJson<ApiOut<T>>(path, body);
      if (r.mode === "fallback") setMsg({ tone: "warn", text: `${r.reason ?? "AI 미연결"} · 규칙 기반 결과를 보여드려요.` });
      return r;
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "요청에 실패했어요." });
      return null;
    } finally {
      setBusy(null);
    }
  }
  return { busy, msg, run };
}

function Chips({ items, tone = "gray" }: { items: string[]; tone?: "gray" | "blue" }) {
  if (!items.length) return <p className="text-[14px] text-secondary">JD에서 찾지 못했어요.</p>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <Label key={s} tone={tone} className="h-7 px-2.5 text-[13px]">
          {s}
        </Label>
      ))}
    </div>
  );
}

export function JDAnalysisView({ a }: { a: JDAnalysis }) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-[15px] leading-[1.7] text-body">{a.summary}</p>
      <div className="grid grid-cols-2 gap-6">
        <div>
          <p className="mb-2 text-[13px] font-semibold text-heading">필수 역량</p>
          <Chips items={a.required_skills} tone="blue" />
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-heading">우대 역량</p>
          <Chips items={a.preferred_skills} />
        </div>
      </div>
      <div>
        <p className="mb-2 text-[13px] font-semibold text-heading">핵심 업무</p>
        <ul className="flex flex-col gap-1 text-[14px] text-body">
          {a.key_tasks.map((t) => (
            <li key={t} className="flex gap-2">
              <span className="text-secondary">·</span>
              {t}
            </li>
          ))}
        </ul>
      </div>
      {a.keywords.length > 0 && (
        <div>
          <p className="mb-2 text-[13px] font-semibold text-heading">직무 키워드</p>
          <p className="text-[14px] text-secondary">{a.keywords.map((k) => `#${k}`).join("  ")}</p>
        </div>
      )}
    </div>
  );
}

const REL = { high: { t: "적합도 높음", tone: "blue" as const }, medium: { t: "적합도 보통", tone: "gray" as const }, low: { t: "참고", tone: "gray" as const } };

export function MatchView({ m, experiences }: { m: MatchResult; experiences: Experience[] }) {
  const byId = new Map(experiences.map((e) => [e.id, e]));
  return (
    <div className="flex flex-col gap-5">
      {m.matches.length === 0 ? (
        <p className="text-[14px] text-secondary">JD와 직접 연결되는 경험을 찾지 못했어요.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {m.matches.map((x) => {
            const e = byId.get(x.experience_id);
            if (!e) return null;
            return (
              <li key={x.experience_id} className="rounded-card p-4 shadow-line">
                <div className="flex items-center gap-2">
                  <Label tone={REL[x.relevance].tone}>{REL[x.relevance].t}</Label>
                  <p className="t-subtitle">{e.name}</p>
                  <span className="t-caption ml-auto">{e.category}</span>
                </div>
                <p className="mt-2 text-[14px] leading-[1.65] text-body">{x.reason}</p>
                {x.evidence && <p className="mt-2 border-l-2 border-hairline pl-3 text-[13px] leading-[1.6] text-secondary">“{x.evidence}”</p>}
                {x.matched_skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {x.matched_skills.map((s) => (
                      <Label key={s} tone="blue">
                        {s}
                      </Label>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-card bg-subtle p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-heading">
            <TriangleAlert size={15} className="text-[#c88a00]" /> 보완이 필요한 역량
          </p>
          {m.gaps.length ? (
            <ul className="flex flex-col gap-1 text-[14px] text-body">
              {m.gaps.map((g) => (
                <li key={g}>· {g}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-secondary">특별히 부족한 역량을 찾지 못했어요.</p>
          )}
        </div>
        <div className="rounded-card bg-subtle p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-heading">
            <Target size={15} className="text-primary" /> 추가 어필 포인트
          </p>
          <ul className="flex flex-col gap-1 text-[14px] text-body">
            {m.appeal_points.map((g) => (
              <li key={g}>· {g}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** 공고 하나에 대한 JD 분석 + 경험 매칭 */
export function JobAIPanel({ job }: { job: Job }) {
  const { state, updateJob } = useStore();
  const { busy, msg, run } = useAICall();
  const verified = state.experiences.filter((e) => e.verified);

  async function analyze() {
    const r = await run<Omit<JDAnalysis, "analyzedAt">>("jd", "/api/ai/analyze-jd", { position: job.position, jd: job.jd });
    if (r) updateJob(job.id, { analysis: { ...r.data, analyzedAt: nowISO() } });
  }
  async function match() {
    const r = await run<Omit<MatchResult, "matchedAt">>("match", "/api/ai/match", { jd: job.jd, analysis: job.analysis, experiences: verified.map(toExpLite) });
    if (r) updateJob(job.id, { match: { ...r.data, matchedAt: nowISO() } });
  }

  return (
    <div className="flex flex-col gap-8">
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="t-heading">JD 분석</h3>
            {job.analysis && <p className="t-caption mt-1">{formatDate(job.analysis.analyzedAt, true)} 분석</p>}
          </div>
          <Button size="sm" variant={job.analysis ? "outline" : "primary"} onClick={analyze} disabled={!!busy || job.jd.trim().length < 20} icon={busy === "jd" ? <Spinner size={14} /> : <Sparkles size={15} />}>
            {job.analysis ? "다시 분석" : "JD 분석하기"}
          </Button>
        </div>
        {job.jd.trim().length < 20 ? (
          <EmptyState title="JD 내용이 부족해요" description="공고 정보 탭에서 JD 원문을 입력하면 핵심 역량을 분석할 수 있어요." />
        ) : job.analysis ? (
          <JDAnalysisView a={job.analysis} />
        ) : (
          <EmptyState title="JD에서 핵심 업무와 필수·우대 역량을 정리해 드려요" />
        )}
      </section>

      <section className="border-t border-hairline pt-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="t-heading">내 경험 매칭</h3>
            <p className="t-caption mt-1">검토를 마친 경험 {verified.length}개를 기준으로 추천해요.</p>
          </div>
          <Button size="sm" variant={job.match ? "outline" : "primary"} onClick={match} disabled={!!busy || !verified.length || job.jd.trim().length < 20} icon={busy === "match" ? <Spinner size={14} /> : <Sparkles size={15} />}>
            {job.match ? "다시 매칭" : "경험 매칭하기"}
          </Button>
        </div>
        {!verified.length ? (
          <EmptyState title="검토 완료된 경험이 없어요" description="문서에서 경험을 추출하고 검토를 마치면 이 공고에 맞는 경험을 추천해 드려요." action={<Button href="/experiences">경험 DB로 이동</Button>} />
        ) : job.match ? (
          <MatchView m={job.match} experiences={state.experiences} />
        ) : (
          <EmptyState title="JD와 내 경험을 연결해 적합한 경험을 찾아 드려요" />
        )}
      </section>
      <p className="t-caption">AI 결과는 참고 자료예요. 실제 경험과 다른 내용이 없는지 확인하고, 최종 제출 책임은 본인에게 있어요. <Link className="underline" href="/assistant">자기소개서 작성 보조로 이동</Link></p>
    </div>
  );
}

export { useAICall };
