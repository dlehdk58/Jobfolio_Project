"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ClipboardPaste, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Experience } from "@/lib/types";
import { postJson, type ApiOut } from "@/lib/api";
import { Button, EmptyState, Field, FilterButton, Input, Label, Modal, Notice, PageHeader, Spinner, Textarea } from "@/components/ui";

type Editable = Omit<Experience, "id" | "createdAt">;
const BLANK: Editable = { name: "", category: "프로젝트", period: "", role: "", tasks: [], skills: [], achievements: [], source: "직접 입력", evidence: "", verified: true };

export default function ExperiencesPage() {
  const { state, updateExperience, deleteExperience, addExperiences, consumeAI } = useStore();
  const params = useSearchParams();
  const [filter, setFilter] = useState<"all" | "pending" | "verified">(params.get("review") ? "pending" : "all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<{ id: string | null; v: Editable } | null>(null);
  const [paste, setPaste] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "info" | "warn" | "error"; text: string } | null>(
    params.get("review")
      ? {
          tone: params.get("fb") ? "warn" : "info",
          text: params.get("fb")
            ? `AI가 연결되지 않아 규칙 기반으로 ${params.get("n")}개를 찾았어요. 내용을 꼭 확인하고 수정해주세요.`
            : `문서에서 경험 ${params.get("n")}개를 찾았어요. 원문 근거와 비교해 검토한 뒤 ‘확정’해주세요. 확정한 경험만 AI 지원 준비에 사용돼요.`,
        }
      : null,
  );

  const list = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return state.experiences.filter((e) => {
      if (filter === "pending" && e.verified) return false;
      if (filter === "verified" && !e.verified) return false;
      if (kw && ![e.name, e.role, ...e.skills, ...e.tasks].some((x) => x.toLowerCase().includes(kw))) return false;
      return true;
    });
  }, [state.experiences, filter, q]);

  const skills = useMemo(() => {
    const m = new Map<string, number>();
    state.experiences.filter((e) => e.verified).forEach((e) => e.skills.forEach((s) => m.set(s, (m.get(s) ?? 0) + 1)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
  }, [state.experiences]);

  const pending = state.experiences.filter((e) => !e.verified).length;

  async function extractFromText() {
    if (pasteText.trim().length < 30) return;
    if (!consumeAI()) {
      setMsg({ tone: "warn", text: "이번 달 AI 이용량을 모두 사용했어요." });
      return;
    }
    setBusy(true);
    try {
      const r = await postJson<ApiOut<{ experiences: Omit<Editable, "source" | "verified">[] }>>("/api/ai/experiences", { sourceLabel: "붙여넣은 텍스트", text: pasteText });
      addExperiences(r.data.experiences.map((e) => ({ ...e, source: "붙여넣은 텍스트", verified: false })));
      setPaste(false);
      setPasteText("");
      setFilter("pending");
      setMsg({ tone: r.mode === "ai" ? "info" : "warn", text: `${r.mode === "fallback" ? `${r.reason ?? "AI 미연결"} · ` : ""}경험 ${r.data.experiences.length}개를 찾았어요. 검토 후 확정해주세요.` });
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "추출에 실패했어요." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="경험 DB"
        description="문서에서 찾은 경험과 역량을 구조화해 두고, 새로운 공고에 맞춰 재활용하세요."
        actions={
          <>
            <Button icon={<ClipboardPaste size={17} />} onClick={() => setPaste(true)}>
              텍스트에서 추출
            </Button>
            <Button variant="primary" icon={<Plus size={18} />} onClick={() => setEditing({ id: null, v: BLANK })}>
              경험 추가
            </Button>
          </>
        }
      />

      {msg && (
        <div className="mb-5">
          <Notice tone={msg.tone}>{msg.text}</Notice>
        </div>
      )}

      <div className="grid grid-cols-[1fr_300px] gap-10">
        <div className="min-w-0">
          <div className="mb-5 flex items-center gap-2">
            <FilterButton active={filter === "all"} onClick={() => setFilter("all")}>
              전체 {state.experiences.length}
            </FilterButton>
            <FilterButton active={filter === "pending"} onClick={() => setFilter("pending")}>
              검토 대기 {pending}
            </FilterButton>
            <FilterButton active={filter === "verified"} onClick={() => setFilter("verified")}>
              확정 {state.experiences.length - pending}
            </FilterButton>
            <div className="relative ml-auto w-64">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="경험명, 역할, 역량 검색"
                aria-label="경험 검색"
                className="h-9 w-full rounded-control bg-subtle pl-9 pr-3 text-[14px] outline-none focus:bg-white focus:shadow-line-primary"
              />
            </div>
          </div>

          {list.length === 0 ? (
            <EmptyState
              title={state.experiences.length ? "조건에 맞는 경험이 없어요" : "아직 정리된 경험이 없어요"}
              description="문서 라이브러리에서 ‘경험 추출’을 누르거나, 이력서 내용을 붙여넣어 경험을 만들어 보세요."
              action={<Button href="/documents">문서 라이브러리로</Button>}
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {list.map((e) => (
                <li key={e.id} className={`rounded-card p-5 ${e.verified ? "shadow-line" : "bg-[#fffdf6] shadow-[inset_0_0_0_1px_#f1e3b5]"}`}>
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {!e.verified && <Label tone="red">검토 필요</Label>}
                        <Label>{e.category}</Label>
                        {e.period && <span className="t-caption">{e.period}</span>}
                      </div>
                      <h3 className="t-subtitle mt-2">{e.name}</h3>
                      {e.role && <p className="text-[14px] text-body">{e.role}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {!e.verified && (
                        <Button size="sm" variant="primary" icon={<CheckCircle2 size={15} />} onClick={() => updateExperience(e.id, { verified: true })}>
                          확정
                        </Button>
                      )}
                      <button type="button" aria-label="수정" onClick={() => setEditing({ id: e.id, v: { ...e } })} className="state-layer flex h-8 w-8 items-center justify-center rounded-control text-secondary">
                        <Pencil size={15} />
                      </button>
                      <button type="button" aria-label="삭제" onClick={() => confirm("이 경험을 삭제할까요?") && deleteExperience(e.id)} className="state-layer flex h-8 w-8 items-center justify-center rounded-control text-secondary">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-5 text-[14px]">
                    <div>
                      <p className="mb-1 text-[12px] font-semibold text-secondary">수행 업무</p>
                      {e.tasks.length ? <p className="leading-[1.6] text-body">{e.tasks.join(" · ")}</p> : <p className="text-[#b4b5b8]">-</p>}
                    </div>
                    <div>
                      <p className="mb-1 text-[12px] font-semibold text-secondary">성과</p>
                      {e.achievements.length ? <p className="font-medium leading-[1.6] text-heading">{e.achievements.join(" · ")}</p> : <p className="text-[#b4b5b8]">-</p>}
                    </div>
                  </div>
                  {e.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {e.skills.map((s) => (
                        <Label key={s} tone="blue">
                          {s}
                        </Label>
                      ))}
                    </div>
                  )}
                  {e.evidence && <p className="mt-3 border-l-2 border-hairline pl-3 text-[13px] leading-[1.6] text-secondary">“{e.evidence}”</p>}
                  <p className="t-caption mt-2">출처: {e.source}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded-card p-5 shadow-line">
            <p className="t-support">내 역량 키워드</p>
            <p className="t-caption mt-1">확정한 경험 기준</p>
            {skills.length ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {skills.map(([s, n]) => (
                  <button key={s} type="button" onClick={() => setQ(s)} className="state-layer inline-flex h-8 items-center gap-1 rounded-chip px-2.5 text-[13px] text-heading shadow-line">
                    {s}
                    <span className="text-secondary">{n}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-[14px] text-secondary">확정한 경험이 없어요.</p>
            )}
          </div>
          <div className="rounded-card bg-subtle p-5 text-[13px] leading-[1.7] text-secondary">
            <p className="mb-1 font-semibold text-heading">AI 사용 원칙</p>
            AI가 추출한 경험은 자동으로 확정되지 않아요. 원문 근거와 비교해 검토하고 확정한 경험만 JD 매칭과 자기소개서 초안에 사용돼요. 문서에 없는 성과나 수치는 만들지 않아요.
          </div>
        </aside>
      </div>

      {editing && <ExperienceEditor initial={editing.v} isNew={!editing.id} onClose={() => setEditing(null)} onSave={(v) => {
        if (editing.id) updateExperience(editing.id, v);
        else addExperiences([v]);
        setEditing(null);
      }} />}

      <Modal
        open={paste}
        onClose={() => setPaste(false)}
        title="텍스트에서 경험 추출"
        width={680}
        footer={
          <>
            <Button onClick={() => setPaste(false)}>취소</Button>
            <Button variant="primary" onClick={extractFromText} disabled={busy || pasteText.trim().length < 30} icon={busy ? <Spinner /> : undefined}>
              경험 추출
            </Button>
          </>
        }
      >
        <p className="mb-3 text-[14px] text-secondary">이력서, 자기소개서, 포트폴리오의 내용을 붙여넣으면 프로젝트·역할·역량·성과로 정리해 드려요.</p>
        <Textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)} className="min-h-72" placeholder="문서 내용을 붙여넣으세요." />
        <p className="t-caption mt-2">입력한 내용은 경험 추출을 위해 AI 서비스(Anthropic Claude)로 전송돼요.</p>
      </Modal>
    </div>
  );
}

function ExperienceEditor({ initial, isNew, onClose, onSave }: { initial: Editable; isNew: boolean; onClose: () => void; onSave: (v: Editable) => void }) {
  const [v, setV] = useState(initial);
  const [tasks, setTasks] = useState(initial.tasks.join("\n"));
  const [skills, setSkills] = useState(initial.skills.join(", "));
  const [ach, setAch] = useState(initial.achievements.join("\n"));
  const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? "경험 추가" : "경험 수정"}
      width={680}
      footer={
        <>
          <Button onClick={onClose}>취소</Button>
          <Button
            variant="primary"
            disabled={!v.name.trim()}
            onClick={() =>
              onSave({
                ...v,
                name: v.name.trim(),
                tasks: lines(tasks),
                skills: skills.split(",").map((x) => x.trim()).filter(Boolean),
                achievements: lines(ach),
                verified: true,
              })
            }
          >
            저장하고 확정
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="경험명" required>
          <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="예: AI 챗봇 구축 프로젝트" />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="유형">
            <Input value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })} placeholder="프로젝트, 인턴…" />
          </Field>
          <Field label="역할">
            <Input value={v.role} onChange={(e) => setV({ ...v, role: e.target.value })} placeholder="예: PM" />
          </Field>
          <Field label="기간">
            <Input value={v.period} onChange={(e) => setV({ ...v, period: e.target.value })} placeholder="2025.03 - 2025.08" />
          </Field>
        </div>
        <Field label="수행 업무" hint="한 줄에 하나씩 입력하세요.">
          <Textarea value={tasks} onChange={(e) => setTasks(e.target.value)} className="min-h-20" />
        </Field>
        <Field label="역량 · 기술" hint="쉼표로 구분하세요.">
          <Input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="RAG, 프로젝트 관리, SQL" />
        </Field>
        <Field label="성과" hint="문서에 근거가 있는 성과만 적어주세요.">
          <Textarea value={ach} onChange={(e) => setAch(e.target.value)} className="min-h-16" />
        </Field>
        <Field label="근거 문장">
          <Textarea value={v.evidence} onChange={(e) => setV({ ...v, evidence: e.target.value })} className="min-h-16" placeholder="원본 문서의 해당 문장" />
        </Field>
      </div>
    </Modal>
  );
}
