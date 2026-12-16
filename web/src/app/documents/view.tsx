"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Download, FilePlus2, FileText, Sparkles, Trash2, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { DOC_TYPES, type DocType, type DocVersion, type Document } from "@/lib/types";
import { extractText, fileToBase64, postJson, type ApiOut } from "@/lib/api";
import { getFile, saveFile } from "@/lib/file-store";
import { cn, formatBytes, formatDate } from "@/lib/utils";
import { Button, EmptyState, Field, FilterButton, Input, Label, Modal, Notice, PageHeader, Select, Spinner } from "@/components/ui";

const ACCEPT = ".pdf,.docx,.txt,.md";
const MAX = 10 * 1024 * 1024;

type UploadTarget = { mode: "new" } | { mode: "version"; doc: Document };

type ExtractedExp = { name: string; category: string; period: string; role: string; tasks: string[]; skills: string[]; achievements: string[]; evidence: string };

export default function DocumentsPage() {
  const { state, addDocument, addVersion, deleteDocument, deleteVersion, addExperiences, updateDocument, consumeAI } = useStore();
  const router = useRouter();
  const [type, setType] = useState<DocType | "전체">("전체");
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [target, setTarget] = useState<UploadTarget | null>(null);
  const [busyVersion, setBusyVersion] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: "info" | "warn" | "error"; text: string } | null>(null);

  const docs = useMemo(
    () => state.documents.filter((d) => type === "전체" || d.type === type).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.documents, type],
  );

  // 버전별 제출 이력
  const submittedTo = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const j of state.jobs) {
      for (const s of j.submission?.documents ?? []) m.set(s.versionId, [...(m.get(s.versionId) ?? []), j.company]);
    }
    return m;
  }, [state.jobs]);

  async function download(v: DocVersion) {
    const blob = await getFile(v.id);
    if (!blob) {
      setMsg({ tone: "warn", text: "이 버전은 샘플 데이터라 원본 파일이 없어요. 직접 업로드한 파일은 내려받을 수 있어요." });
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = v.fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function preview(v: DocVersion) {
    const blob = await getFile(v.id);
    if (!blob) {
      setMsg({ tone: "warn", text: "이 버전은 샘플 데이터라 원본 파일이 없어요." });
      return;
    }
    window.open(URL.createObjectURL(blob), "_blank", "noopener");
  }

  async function extract(doc: Document, v: DocVersion) {
    setMsg(null);
    const blob = await getFile(v.id);
    const isPdf = v.fileName.toLowerCase().endsWith(".pdf");
    if (!v.text && !(isPdf && blob)) {
      setMsg({ tone: "warn", text: "추출할 문서 내용이 없어요. PDF·DOCX·TXT 파일을 직접 업로드한 버전에서 사용할 수 있어요." });
      return;
    }
    if (isPdf && blob && blob.size > 4 * 1024 * 1024) {
      setMsg({ tone: "warn", text: "PDF가 4MB를 넘어 AI로 보낼 수 없어요. 용량을 줄인 파일로 다시 시도해주세요." });
      return;
    }
    if (!consumeAI()) {
      setMsg({ tone: "warn", text: "이번 달 AI 이용량을 모두 사용했어요." });
      return;
    }
    setBusyVersion(v.id);
    try {
      const r = await postJson<ApiOut<{ experiences: ExtractedExp[] }>>("/api/ai/experiences", {
        sourceLabel: `${doc.title} v${v.version}`,
        text: v.text || undefined,
        pdfBase64: isPdf && blob ? await fileToBase64(blob) : undefined,
      });
      const items = r.data.experiences;
      if (!items.length) {
        setMsg({ tone: "warn", text: "문서에서 경험을 찾지 못했어요." });
        return;
      }
      addExperiences(items.map((e) => ({ ...e, source: `${doc.title} v${v.version}`, verified: false })));
      router.push(`/experiences?review=1&n=${items.length}${r.mode === "fallback" ? "&fb=1" : ""}`);
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "경험 추출에 실패했어요." });
    } finally {
      setBusyVersion(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="문서 라이브러리"
        description="이력서·자기소개서·포트폴리오를 버전 단위로 관리하고, 제출 당시 버전을 보존해요."
        actions={
          <Button variant="primary" icon={<Upload size={18} />} onClick={() => setTarget({ mode: "new" })}>
            문서 업로드
          </Button>
        }
      />

      <div className="mb-5 flex items-center gap-2">
        {(["전체", ...DOC_TYPES] as const).map((t) => (
          <FilterButton key={t} active={type === t} onClick={() => setType(t)}>
            {t}
            <span className="text-[13px] opacity-70">{t === "전체" ? state.documents.length : state.documents.filter((d) => d.type === t).length}</span>
          </FilterButton>
        ))}
      </div>

      {msg && (
        <div className="mb-4">
          <Notice tone={msg.tone}>{msg.text}</Notice>
        </div>
      )}

      {docs.length === 0 ? (
        <EmptyState
          icon={<FileText size={32} />}
          title="업로드한 문서가 없어요"
          description="PDF, DOCX 파일을 올리면 버전별로 보관하고 경험 DB도 만들 수 있어요."
          action={
            <Button variant="primary" onClick={() => setTarget({ mode: "new" })}>
              첫 문서 업로드
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-card shadow-line">
          <div className="grid grid-cols-[120px_1fr_120px_140px_200px] gap-4 bg-subtle px-6 py-3 text-[13px] text-secondary">
            <span>유형</span>
            <span>문서명</span>
            <span>최신 버전</span>
            <span>수정일</span>
            <span />
          </div>
          {docs.map((d) => {
            const open = openIds.includes(d.id);
            const latest = [...d.versions].sort((a, b) => b.version - a.version)[0];
            return (
              <div key={d.id} className="border-t border-hairline">
                <div className="grid grid-cols-[120px_1fr_120px_140px_200px] items-center gap-4 px-6 py-4">
                  <span>
                    <Label tone="blue">{d.type}</Label>
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenIds((x) => (open ? x.filter((i) => i !== d.id) : [...x, d.id]))}
                    className="flex min-w-0 items-center gap-2 text-left"
                    aria-expanded={open}
                  >
                    <FileText size={18} className="shrink-0 text-secondary" />
                    <span className="truncate text-[15px] font-semibold text-heading">{d.title}</span>
                    <span className="t-caption shrink-0">버전 {d.versions.length}개</span>
                    <ChevronDown size={16} className={cn("shrink-0 text-secondary transition-transform", open && "rotate-180")} />
                  </button>
                  <span className="text-[14px] text-body">{latest ? `v${latest.version}` : "-"}</span>
                  <span className="text-[14px] text-body">{formatDate(d.updatedAt)}</span>
                  <div className="flex justify-end gap-1.5">
                    <Button size="sm" icon={<FilePlus2 size={15} />} onClick={() => setTarget({ mode: "version", doc: d })}>
                      새 버전
                    </Button>
                    <button
                      type="button"
                      aria-label="문서 삭제"
                      onClick={() => confirm(`'${d.title}' 문서와 모든 버전을 삭제할까요? 이미 제출 확정한 기록은 공고에 남아요.`) && deleteDocument(d.id)}
                      className="state-layer flex h-8 w-8 items-center justify-center rounded-control text-secondary"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                {open && (
                  <div className="bg-[#fcfcfc] px-6 pb-4">
                    <div className="mb-3 flex items-center gap-2 pl-[136px]">
                      <span className="text-[13px] text-secondary">문서명</span>
                      <input
                        defaultValue={d.title}
                        onBlur={(e) => e.target.value.trim() && e.target.value !== d.title && updateDocument(d.id, { title: e.target.value.trim() })}
                        className="h-8 w-72 rounded-[6px] bg-white px-2.5 text-[14px] shadow-line outline-none focus:shadow-line-primary"
                        aria-label="문서명 수정"
                      />
                    </div>
                    <ul className="flex flex-col gap-1.5 pl-[136px]">
                      {[...d.versions]
                        .sort((a, b) => b.version - a.version)
                        .map((v) => (
                          <li key={v.id} className="flex items-center gap-4 rounded-control bg-white px-4 py-3 shadow-line">
                            <span className="w-8 text-[14px] font-bold text-heading">v{v.version}</span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[14px] text-heading">{v.fileName}</p>
                              <p className="t-caption mt-0.5">
                                {formatDate(v.createdAt, true)} · {formatBytes(v.size)}
                                {v.note && ` · ${v.note}`}
                              </p>
                            </div>
                            {submittedTo.get(v.id) && <Label tone="green">{submittedTo.get(v.id)!.join(", ")} 제출</Label>}
                            <div className="flex items-center gap-1">
                              <Button size="sm" variant="text" onClick={() => extract(d, v)} disabled={!!busyVersion} icon={busyVersion === v.id ? <Spinner size={14} /> : <Sparkles size={15} />}>
                                경험 추출
                              </Button>
                              <button type="button" onClick={() => preview(v)} className="state-layer h-8 rounded-control px-2.5 text-[13px] text-body">
                                미리보기
                              </button>
                              <button type="button" aria-label="다운로드" onClick={() => download(v)} className="state-layer flex h-8 w-8 items-center justify-center rounded-control text-secondary">
                                <Download size={15} />
                              </button>
                              {d.versions.length > 1 && (
                                <button
                                  type="button"
                                  aria-label="버전 삭제"
                                  onClick={() => confirm(`v${v.version}을 삭제할까요?`) && deleteVersion(d.id, v.id)}
                                  className="state-layer flex h-8 w-8 items-center justify-center rounded-control text-secondary"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="t-caption mt-4">파일은 지금 이 브라우저에만 저장돼요. 계정 연동(Supabase Storage) 후 기기 간 동기화를 지원할 예정이에요.</p>

      {target && (
        <UploadModal
          target={target}
          onClose={() => setTarget(null)}
          onDone={async ({ file, docType, title, note, text }) => {
            const meta = { fileName: file.name, size: file.size, mime: file.type || "application/octet-stream", note, text };
            let versionId: string;
            if (target.mode === "new") {
              const { doc, version } = addDocument(docType, title, meta);
              versionId = version.id;
              setOpenIds((x) => [...x, doc.id]);
            } else {
              versionId = addVersion(target.doc.id, meta).id;
              setOpenIds((x) => [...x, target.doc.id]);
            }
            await saveFile(versionId, file);
            setTarget(null);
            setMsg({ tone: "info", text: "업로드했어요. ‘경험 추출’을 누르면 문서 속 경험을 경험 DB로 정리해 드려요." });
          }}
        />
      )}
    </div>
  );
}

function UploadModal({
  target,
  onClose,
  onDone,
}: {
  target: UploadTarget;
  onClose: () => void;
  onDone: (v: { file: File; docType: DocType; title: string; note: string; text: string }) => Promise<void>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState<DocType>(target.mode === "version" ? target.doc.type : "이력서");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function pick(f: File | undefined) {
    setErr("");
    if (!f) return;
    if (!/\.(pdf|docx|txt|md)$/i.test(f.name)) return setErr("PDF, DOCX, TXT 파일만 업로드할 수 있어요.");
    if (f.size > MAX) return setErr("10MB 이하 파일만 업로드할 수 있어요.");
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  }

  async function submit() {
    if (!file) return setErr("파일을 선택해주세요.");
    if (target.mode === "new" && !title.trim()) return setErr("문서명을 입력해주세요.");
    setBusy(true);
    try {
      const text = await extractText(file);
      await onDone({ file, docType, title: title.trim(), note: note.trim(), text });
    } catch {
      setErr("업로드에 실패했어요. 다시 시도해주세요.");
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={target.mode === "new" ? "문서 업로드" : `새 버전 업로드 · ${target.doc.title}`}
      footer={
        <>
          <Button onClick={onClose}>취소</Button>
          <Button variant="primary" onClick={submit} disabled={busy || !file} icon={busy ? <Spinner /> : undefined}>
            업로드
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            pick(e.dataTransfer.files[0]);
          }}
          className={cn("flex flex-col items-center justify-center rounded-card border border-dashed px-6 py-10 text-center", drag ? "border-primary bg-primary-soft" : "border-[#d4d5d8] bg-subtle")}
        >
          <Upload size={26} className="mb-2 text-secondary" />
          {file ? (
            <>
              <p className="text-[15px] font-semibold text-heading">{file.name}</p>
              <p className="t-caption mt-1">{formatBytes(file.size)} · 다른 파일을 선택하려면 클릭</p>
            </>
          ) : (
            <>
              <p className="text-[15px] font-semibold text-heading">파일을 끌어 놓거나 클릭해서 선택하세요</p>
              <p className="t-caption mt-1">PDF · DOCX · TXT, 최대 10MB</p>
            </>
          )}
        </button>
        <input ref={inputRef} type="file" accept={ACCEPT} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />

        {target.mode === "new" && (
          <div className="grid grid-cols-[160px_1fr] gap-3">
            <Field label="문서 유형">
              <Select value={docType} onChange={(e) => setDocType(e.target.value as DocType)}>
                {DOC_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            </Field>
            <Field label="문서명" required>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: 서비스 기획 이력서" />
            </Field>
          </div>
        )}
        <Field label="버전 메모" hint={target.mode === "version" ? "이전 버전은 그대로 보존돼요." : undefined}>
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="예: 데이터 분석 경험 보강" />
        </Field>
        {err && <Notice tone="error">{err}</Notice>}
      </div>
    </Modal>
  );
}
