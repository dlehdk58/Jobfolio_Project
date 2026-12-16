"use client";

import { useState } from "react";
import { FileText, Lock } from "lucide-react";
import { DOC_TYPES, type Job, type SubmissionSnapshot } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn, formatDate, nowISO } from "@/lib/utils";
import { Button, Label, Modal } from "./ui";

/** 공고별 제출 문서 연결 + 제출 확정(Snapshot) */
export function SubmitDocs({ job }: { job: Job }) {
  const { state, updateJob } = useStore();
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<string[]>(job.linkedVersionIds);

  const allVersions = state.documents.flatMap((d) => d.versions.map((v) => ({ d, v })));
  const linked = allVersions.filter(({ v }) => job.linkedVersionIds.includes(v.id));

  function openPicker() {
    setSel(job.linkedVersionIds);
    setOpen(true);
  }

  function toggle(docId: string, versionId: string) {
    // 한 문서에서는 하나의 버전만 연결
    const doc = state.documents.find((d) => d.id === docId);
    const sameDoc = new Set(doc?.versions.map((v) => v.id));
    setSel((cur) => (cur.includes(versionId) ? cur.filter((x) => x !== versionId) : [...cur.filter((x) => !sameDoc.has(x)), versionId]));
  }

  function confirmSubmit() {
    const snapshot: SubmissionSnapshot[] = linked.map(({ d, v }) => ({
      versionId: v.id,
      documentId: d.id,
      documentTitle: d.title,
      docType: d.type,
      version: v.version,
      fileName: v.fileName,
    }));
    updateJob(job.id, {
      submission: { submittedAt: nowISO(), documents: snapshot },
      status: ["관심 공고", "지원 예정"].includes(job.status) ? "지원 완료" : job.status,
      appliedAt: job.appliedAt ?? nowISO(),
    });
  }

  return (
    <div>
      {job.submission ? (
        <div className="rounded-card bg-subtle p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-heading">
            <Lock size={14} /> 제출 확정 · {formatDate(job.submission.submittedAt)}
          </p>
          <ul className="flex flex-col gap-1.5">
            {job.submission.documents.map((s) => (
              <li key={s.versionId} className="flex items-center gap-2 text-[14px]">
                <Label>{s.docType}</Label>
                <span className="truncate text-heading">{s.documentTitle}</span>
                <span className="t-caption ml-auto shrink-0">v{s.version}</span>
              </li>
            ))}
          </ul>
          <p className="t-caption mt-3">제출 당시 버전이 보존돼요. 원본 문서를 수정해도 이 기록은 바뀌지 않아요.</p>
          <button type="button" className="mt-2 text-[13px] text-secondary underline hover:text-heading" onClick={() => updateJob(job.id, { submission: null })}>
            제출 확정 취소
          </button>
        </div>
      ) : (
        <>
          {linked.length ? (
            <ul className="mb-3 flex flex-col gap-2">
              {linked.map(({ d, v }) => (
                <li key={v.id} className="flex items-center gap-2 text-[14px]">
                  <FileText size={15} className="shrink-0 text-secondary" />
                  <span className="truncate text-heading">{d.title}</span>
                  <span className="t-caption ml-auto shrink-0">v{v.version}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-3 text-[14px] text-secondary">이 공고에 제출할 문서 버전을 연결하세요.</p>
          )}
          <div className="flex gap-2">
            <Button size="sm" onClick={openPicker} className="flex-1">
              문서 연결
            </Button>
            <Button size="sm" variant="primary" disabled={!linked.length} onClick={confirmSubmit} className="flex-1">
              제출 확정
            </Button>
          </div>
        </>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="제출 문서 선택"
        width={620}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>취소</Button>
            <Button
              variant="primary"
              onClick={() => {
                updateJob(job.id, { linkedVersionIds: sel });
                setOpen(false);
              }}
            >
              {sel.length}개 연결
            </Button>
          </>
        }
      >
        {state.documents.length === 0 ? (
          <p className="py-6 text-center text-[14px] text-secondary">문서 라이브러리에 업로드한 문서가 없어요.</p>
        ) : (
          <div className="flex flex-col gap-6">
            {DOC_TYPES.map((t) => {
              const docs = state.documents.filter((d) => d.type === t);
              if (!docs.length) return null;
              return (
                <div key={t}>
                  <p className="mb-2 text-[13px] font-semibold text-secondary">{t}</p>
                  <div className="flex flex-col gap-2">
                    {docs.map((d) => (
                      <div key={d.id} className="rounded-card p-3 shadow-line">
                        <p className="mb-2 text-[14px] font-semibold text-heading">{d.title}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {[...d.versions].reverse().map((v) => {
                            const on = sel.includes(v.id);
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => toggle(d.id, v.id)}
                                aria-pressed={on}
                                className={cn(
                                  "state-layer h-8 rounded-control px-3 text-[13px] font-medium",
                                  on ? "bg-primary-soft text-primary shadow-line-primary" : "text-heading shadow-line",
                                )}
                                title={v.fileName}
                              >
                                v{v.version} · {formatDate(v.createdAt).slice(2)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
