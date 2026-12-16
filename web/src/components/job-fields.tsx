"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { APPLICATION_STATUSES, COMPANY_TYPES, INDUSTRIES, SOURCES, type Job } from "@/lib/types";
import { postJson, type ApiOut } from "@/lib/api";
import { useStore } from "@/lib/store";
import { Button, Field, Input, Notice, Select, Spinner, Textarea } from "./ui";

export type JobDraft = Pick<
  Job,
  "url" | "source" | "company" | "position" | "title" | "deadline" | "jd" | "companyType" | "industry" | "classificationReason" | "memo" | "status"
>;

export function JobFields({ value, onChange, showStatus = true }: { value: JobDraft; onChange: (v: JobDraft) => void; showStatus?: boolean }) {
  const { consumeAI } = useStore();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "info" | "warn" | "error"; text: string } | null>(null);
  const set = <K extends keyof JobDraft>(k: K, v: JobDraft[K]) => onChange({ ...value, [k]: v });

  async function classify() {
    if (!value.company.trim()) {
      setMsg({ tone: "warn", text: "기업명을 먼저 입력해주세요." });
      return;
    }
    if (!consumeAI()) {
      setMsg({ tone: "warn", text: "이번 달 AI 이용량을 모두 사용했어요. 요금제를 확인해주세요." });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const r = await postJson<ApiOut<{ company_type: JobDraft["companyType"]; industry: JobDraft["industry"]; classification_reason: string }>>("/api/ai/classify", {
        company: value.company,
        title: value.title,
        jd: value.jd,
      });
      onChange({ ...value, companyType: r.data.company_type, industry: r.data.industry, classificationReason: r.data.classification_reason });
      setMsg(r.mode === "ai" ? { tone: "info", text: r.data.classification_reason } : { tone: "warn", text: `${r.reason ?? "AI 미연결"} — ${r.data.classification_reason}` });
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "분류에 실패했어요." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4">
        <Field label="기업명" required>
          <Input value={value.company} onChange={(e) => set("company", e.target.value)} placeholder="예: 누리커머스" />
        </Field>
        <Field label="직무명" required>
          <Input value={value.position} onChange={(e) => set("position", e.target.value)} placeholder="예: 서비스 기획자" />
        </Field>
      </div>
      <Field label="공고명">
        <Input value={value.title} onChange={(e) => set("title", e.target.value)} placeholder="채용공고 제목" />
      </Field>
      <div className="grid grid-cols-3 gap-4">
        <Field label="마감일">
          <div className="flex items-center gap-3">
            <Input type="date" value={value.deadline ?? ""} disabled={value.deadline === null} onChange={(e) => set("deadline", e.target.value || "")} className="disabled:bg-subtle disabled:text-secondary" />
          </div>
        </Field>
        <Field label="채용 형태">
          <label className="flex h-11 cursor-pointer items-center gap-2 text-[14px] text-heading">
            <input type="checkbox" className="h-4 w-4 accent-[#0066ff]" checked={value.deadline === null} onChange={(e) => set("deadline", e.target.checked ? null : "")} />
            상시채용 (마감일 없음)
          </label>
        </Field>
        <Field label="공고 출처">
          <Select value={value.source} onChange={(e) => set("source", e.target.value as JobDraft["source"])}>
            {SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="rounded-card bg-subtle p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[13px] font-semibold text-heading">AI 분류 라벨</p>
          <Button size="sm" variant="text" onClick={classify} disabled={busy} icon={busy ? <Spinner size={14} /> : <Sparkles size={15} />}>
            AI로 다시 분류
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="기업 형태">
            <Select value={value.companyType} onChange={(e) => set("companyType", e.target.value as JobDraft["companyType"])}>
              {COMPANY_TYPES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
          <Field label="산업 도메인">
            <Select value={value.industry} onChange={(e) => set("industry", e.target.value as JobDraft["industry"])}>
              {INDUSTRIES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
        </div>
        {msg ? (
          <div className="mt-3">
            <Notice tone={msg.tone}>{msg.text}</Notice>
          </div>
        ) : value.classificationReason ? (
          <p className="t-caption mt-3 leading-[1.6]">분류 근거: {value.classificationReason}</p>
        ) : null}
        <p className="t-caption mt-2">기업 규모를 확인할 수 없으면 임의로 추정하지 않고 ‘기타 / 미확인’으로 표시해요.</p>
      </div>

      <Field label="JD 원문" hint="주요 업무, 자격 요건, 우대 사항을 포함하면 AI 분석이 정확해져요.">
        <Textarea value={value.jd} onChange={(e) => set("jd", e.target.value)} className="min-h-56" placeholder="공고의 상세 내용을 붙여넣으세요." />
      </Field>
      <div className={showStatus ? "grid grid-cols-[1fr_200px] gap-4" : ""}>
        <Field label="메모">
          <Textarea value={value.memo} onChange={(e) => set("memo", e.target.value)} className="min-h-20" placeholder="지원 동기, 참고할 점 등을 자유롭게 기록하세요." />
        </Field>
        {showStatus && (
          <Field label="지원 상태">
            <Select value={value.status} onChange={(e) => set("status", e.target.value as JobDraft["status"])}>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
        )}
      </div>
    </div>
  );
}
