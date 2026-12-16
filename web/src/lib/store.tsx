"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AppState, CoverLetterDraft, DocType, DocVersion, Document, Experience, Job, PaymentRecord } from "./types";
import { FREE_AI_LIMIT, PREMIUM_AI_LIMIT } from "./types";
import { createSeed } from "./seed";
import { nowISO, todayStr, uid } from "./utils";
import { deleteFile } from "./file-store";
import { PREMIUM_DAYS, addDays } from "./billing";

/**
 * MVP 데이터 계층.
 * 지금은 브라우저 localStorage에 저장한다. Supabase 연동 시 이 파일의 액션만 API 호출로 교체하면 된다.
 */
const KEY = "jobfolio:v1";

type Actions = {
  state: AppState;
  addJob: (job: Omit<Job, "id" | "createdAt" | "updatedAt">) => Job;
  updateJob: (id: string, patch: Partial<Job>) => void;
  deleteJob: (id: string) => void;
  findJobByUrl: (url: string) => Job | undefined;
  addDocument: (type: DocType, title: string, version: Omit<DocVersion, "id" | "version" | "createdAt">) => { doc: Document; version: DocVersion };
  addVersion: (docId: string, version: Omit<DocVersion, "id" | "version" | "createdAt">) => DocVersion;
  updateDocument: (id: string, patch: Partial<Pick<Document, "title" | "type">>) => void;
  deleteDocument: (id: string) => void;
  deleteVersion: (docId: string, versionId: string) => void;
  addExperiences: (items: Omit<Experience, "id" | "createdAt">[]) => void;
  updateExperience: (id: string, patch: Partial<Experience>) => void;
  deleteExperience: (id: string) => void;
  addDraft: (d: Omit<CoverLetterDraft, "id" | "createdAt">) => CoverLetterDraft;
  deleteDraft: (id: string) => void;
  setProfile: (p: Partial<AppState["profile"]>) => void;
  setPlan: (plan: AppState["plan"]) => void;
  /** 결제 승인 후 Premium 이용권 시작 (같은 주문은 한 번만 반영) */
  activatePremium: (payment: PaymentRecord) => void;
  /** 환불 완료 후 이용권 해지 */
  markRefunded: (payment: PaymentRecord) => void;
  aiRemaining: () => number;
  consumeAI: () => boolean;
  resetDemo: () => void;
  clearAll: () => void;
};

const Ctx = createContext<Actions | null>(null);

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return expireSubscription(JSON.parse(raw) as AppState);
  } catch {
    /* ignore */
  }
  return createSeed();
}

/** 이용 기간이 끝난 Premium 이용권은 Free 로 되돌린다 (자동 결제 없음) */
function expireSubscription(s: AppState): AppState {
  const sub = s.subscription;
  if (sub?.status === "active" && new Date(sub.expiresAt).getTime() < Date.now()) {
    return { ...s, plan: "free", subscription: { ...sub, status: "expired" } };
  }
  return s;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    // localStorage는 브라우저에만 있으므로 마운트 후 읽는다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(load());
  }, []);

  useEffect(() => {
    if (!state) return;
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const update = useCallback((fn: (s: AppState) => AppState) => {
    setState((s) => (s ? fn(s) : s));
  }, []);

  const actions = useMemo<Actions | null>(() => {
    if (!state) return null;
    const month = todayStr().slice(0, 7);
    const limit = state.plan === "premium" ? PREMIUM_AI_LIMIT : FREE_AI_LIMIT;
    const used = state.aiUsage.month === month ? state.aiUsage.count : 0;

    return {
      state,
      addJob(job) {
        const j: Job = { ...job, id: uid(), createdAt: nowISO(), updatedAt: nowISO() };
        update((s) => ({ ...s, jobs: [j, ...s.jobs] }));
        return j;
      },
      updateJob(id, patch) {
        update((s) => ({
          ...s,
          jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch, updatedAt: nowISO() } : j)),
        }));
      },
      deleteJob(id) {
        update((s) => ({
          ...s,
          jobs: s.jobs.filter((j) => j.id !== id),
          drafts: s.drafts.filter((d) => d.jobId !== id),
        }));
      },
      findJobByUrl(url) {
        return state.jobs.find((j) => j.url === url);
      },
      addDocument(type, title, v) {
        const version: DocVersion = { ...v, id: uid(), version: 1, createdAt: nowISO() };
        const doc: Document = { id: uid(), type, title, versions: [version], createdAt: nowISO(), updatedAt: nowISO() };
        update((s) => ({ ...s, documents: [doc, ...s.documents] }));
        return { doc, version };
      },
      addVersion(docId, v) {
        const doc = state.documents.find((d) => d.id === docId);
        const next = (doc ? Math.max(0, ...doc.versions.map((x) => x.version)) : 0) + 1;
        const version: DocVersion = { ...v, id: uid(), version: next, createdAt: nowISO() };
        update((s) => ({
          ...s,
          documents: s.documents.map((d) =>
            d.id === docId ? { ...d, versions: [...d.versions, version], updatedAt: nowISO() } : d,
          ),
        }));
        return version;
      },
      updateDocument(id, patch) {
        update((s) => ({
          ...s,
          documents: s.documents.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: nowISO() } : d)),
        }));
      },
      deleteDocument(id) {
        const doc = state.documents.find((d) => d.id === id);
        doc?.versions.forEach((v) => deleteFile(v.id));
        const ids = new Set(doc?.versions.map((v) => v.id));
        update((s) => ({
          ...s,
          documents: s.documents.filter((d) => d.id !== id),
          // 제출 스냅샷(submission)은 보존하고, 아직 제출 전 연결만 해제한다.
          jobs: s.jobs.map((j) => ({ ...j, linkedVersionIds: j.linkedVersionIds.filter((v) => !ids.has(v)) })),
        }));
      },
      deleteVersion(docId, versionId) {
        deleteFile(versionId);
        update((s) => ({
          ...s,
          documents: s.documents.map((d) =>
            d.id === docId ? { ...d, versions: d.versions.filter((v) => v.id !== versionId) } : d,
          ),
          jobs: s.jobs.map((j) => ({ ...j, linkedVersionIds: j.linkedVersionIds.filter((v) => v !== versionId) })),
        }));
      },
      addExperiences(items) {
        const list = items.map((e) => ({ ...e, id: uid(), createdAt: nowISO() }));
        update((s) => ({ ...s, experiences: [...list, ...s.experiences] }));
      },
      updateExperience(id, patch) {
        update((s) => ({ ...s, experiences: s.experiences.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
      },
      deleteExperience(id) {
        update((s) => ({ ...s, experiences: s.experiences.filter((e) => e.id !== id) }));
      },
      addDraft(d) {
        const draft = { ...d, id: uid(), createdAt: nowISO() };
        update((s) => ({ ...s, drafts: [draft, ...s.drafts] }));
        return draft;
      },
      deleteDraft(id) {
        update((s) => ({ ...s, drafts: s.drafts.filter((d) => d.id !== id) }));
      },
      setProfile(p) {
        update((s) => ({ ...s, profile: { ...s.profile, ...p } }));
      },
      setPlan(plan) {
        update((s) => ({ ...s, plan }));
      },
      activatePremium(p) {
        update((s) => {
          const payments = s.payments ?? [];
          if (payments.some((x) => x.orderId === p.orderId)) return s;
          // 이용 중에 다시 결제하면 남은 기간 뒤에 이어 붙인다.
          const base =
            s.subscription?.status === "active" && new Date(s.subscription.expiresAt) > new Date(p.approvedAt)
              ? s.subscription.expiresAt
              : p.approvedAt;
          return {
            ...s,
            plan: "premium",
            payments: [p, ...payments],
            subscription: {
              plan: "premium",
              status: "active",
              startedAt: s.subscription?.status === "active" ? s.subscription.startedAt : p.approvedAt,
              expiresAt: addDays(base, PREMIUM_DAYS),
              orderId: p.orderId,
              paymentKey: p.paymentKey,
            },
          };
        });
      },
      markRefunded(p) {
        update((s) => {
          const payments = (s.payments ?? []).map((x) =>
            x.orderId === p.orderId ? { ...x, status: "CANCELED" as const, canceledAt: p.canceledAt ?? nowISO() } : x,
          );
          const isCurrent = s.subscription?.orderId === p.orderId;
          return {
            ...s,
            payments,
            plan: isCurrent ? "free" : s.plan,
            subscription: isCurrent && s.subscription ? { ...s.subscription, status: "canceled" } : s.subscription,
          };
        });
      },
      aiRemaining() {
        return Math.max(0, limit - used);
      },
      consumeAI() {
        if (used >= limit) return false;
        update((s) => ({ ...s, aiUsage: { month, count: (s.aiUsage.month === month ? s.aiUsage.count : 0) + 1 } }));
        return true;
      },
      resetDemo() {
        setState(createSeed());
      },
      clearAll() {
        update((s) => ({ ...s, jobs: [], documents: [], experiences: [], drafts: [] }));
      },
    };
  }, [state, update]);

  if (!actions) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="t-caption">불러오는 중…</div>
      </div>
    );
  }
  return <Ctx.Provider value={actions}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
