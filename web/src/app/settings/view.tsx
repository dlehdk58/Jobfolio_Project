"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { FREE_AI_LIMIT, PREMIUM_AI_LIMIT } from "@/lib/types";
import { REFUND_DAYS, isRefundable } from "@/lib/billing";
import type { PaymentRecord } from "@/lib/types";
import { Button, Field, Input, Label, Notice, PageHeader, Panel } from "@/components/ui";

export default function SettingsPage() {
  const { state, setProfile, aiRemaining, resetDemo, clearAll, markRefunded } = useStore();
  const [refunding, setRefunding] = useState<string | null>(null);
  const [billingError, setBillingError] = useState("");
  const sub = state.subscription;
  const payments = state.payments ?? [];

  async function refund(p: PaymentRecord) {
    if (!confirm(`${p.amount.toLocaleString("ko-KR")}원을 전액 환불하고 Premium을 해지할까요? 해지하면 바로 Free로 바뀌어요.`)) return;
    setRefunding(p.orderId);
    setBillingError("");
    try {
      const res = await fetch("/api/payments/cancel", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ paymentKey: p.paymentKey }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "환불하지 못했어요.");
      markRefunded({ ...p, status: "CANCELED", canceledAt: json.canceledAt });
    } catch (e) {
      setBillingError(e instanceof Error ? e.message : "환불하지 못했어요.");
    } finally {
      setRefunding(null);
    }
  }
  const [name, setName] = useState(state.profile.name);
  const [role, setRole] = useState(state.profile.desiredRole);
  const [saved, setSaved] = useState(false);
  const limit = state.plan === "premium" ? PREMIUM_AI_LIMIT : FREE_AI_LIMIT;
  const used = limit - aiRemaining();

  return (
    <div>
      <PageHeader title="마이페이지" description="프로필과 이용 현황, 데이터를 관리하세요." />
      <div className="grid grid-cols-[1fr_360px] gap-8">
        <div className="flex flex-col gap-6">
          <Panel>
            <h2 className="t-heading mb-5">프로필</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="이름">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="대시보드에 표시될 이름" />
              </Field>
              <Field label="희망 직무">
                <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="예: 서비스 기획 / PM" />
              </Field>
            </div>
            <div className="mt-5 flex items-center justify-end gap-3">
              {saved && <span className="text-[14px] text-primary">저장했어요</span>}
              <Button
                variant="primary"
                onClick={() => {
                  setProfile({ name: name.trim(), desiredRole: role.trim(), onboarded: true });
                  setSaved(true);
                }}
              >
                저장
              </Button>
            </div>
          </Panel>

          <Panel>
            <h2 className="t-heading mb-2">구독 · 결제 내역</h2>
            <p className="mb-5 text-[14px] text-secondary">
              {sub?.status === "active"
                ? `Premium 이용권을 ${new Date(sub.expiresAt).toLocaleDateString("ko-KR")}까지 이용할 수 있어요. 자동으로 다시 결제되지 않아요.`
                : sub?.status === "expired"
                  ? "Premium 이용 기간이 끝나 Free로 바뀌었어요."
                  : sub?.status === "canceled"
                    ? "Premium을 해지하고 환불했어요."
                    : "아직 결제 내역이 없어요."}{" "}
              결제일로부터 {REFUND_DAYS}일 이내 결제는 전액 환불할 수 있어요.
            </p>
            {billingError && (
              <div className="mb-3">
                <Notice tone="error">{billingError}</Notice>
              </div>
            )}
            {payments.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {payments.map((p) => {
                  const canRefund = p.status === "DONE" && isRefundable(p.approvedAt);
                  return (
                    <li key={p.orderId} className="flex items-center gap-4 rounded-card bg-subtle px-5 py-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-[15px] font-semibold text-heading">{p.orderName}</p>
                          {p.status === "CANCELED" ? <Label tone="red">환불 완료</Label> : <Label tone="green">결제 완료</Label>}
                        </div>
                        <p className="t-caption mt-0.5">
                          {new Date(p.approvedAt).toLocaleString("ko-KR")} · {p.method || "결제"} · {p.amount.toLocaleString("ko-KR")}원
                          {p.canceledAt && ` · 환불 ${new Date(p.canceledAt).toLocaleDateString("ko-KR")}`}
                        </p>
                      </div>
                      {p.receiptUrl && (
                        <Button href={p.receiptUrl} target="_blank" rel="noreferrer">
                          영수증
                        </Button>
                      )}
                      {canRefund && (
                        <Button variant="danger" disabled={refunding === p.orderId} onClick={() => refund(p)}>
                          {refunding === p.orderId ? "환불 중…" : "환불·해지"}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Button href="/pricing" variant="primary">
                Premium 알아보기
              </Button>
            )}
          </Panel>

          <Panel>
            <h2 className="t-heading mb-2">데이터 관리</h2>
            <p className="mb-5 text-[14px] text-secondary">MVP에서는 모든 데이터가 이 브라우저에만 저장돼요. 다른 기기와 동기화되지 않아요.</p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-card bg-subtle px-5 py-4">
                <div>
                  <p className="text-[15px] font-semibold text-heading">샘플 데이터로 초기화</p>
                  <p className="t-caption mt-0.5">가상의 공고·문서·경험으로 다시 채워요.</p>
                </div>
                <Button onClick={() => confirm("현재 데이터를 지우고 샘플 데이터로 바꿀까요?") && resetDemo()}>초기화</Button>
              </div>
              <div className="flex items-center justify-between rounded-card bg-subtle px-5 py-4">
                <div>
                  <p className="text-[15px] font-semibold text-heading">모든 데이터 삭제</p>
                  <p className="t-caption mt-0.5">공고, 문서, 경험, AI 분석 결과를 모두 삭제해요. 되돌릴 수 없어요.</p>
                </div>
                <Button variant="danger" onClick={() => confirm("모든 공고·문서·경험·초안을 삭제할까요? 되돌릴 수 없어요.") && clearAll()}>
                  전체 삭제
                </Button>
              </div>
            </div>
          </Panel>
        </div>

        <aside className="flex flex-col gap-4">
          <Panel>
            <p className="t-caption">현재 요금제</p>
            <p className="t-heading mt-1">{state.plan === "premium" ? "Premium" : "Free"}</p>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-[14px]">
                <span className="text-body">이번 달 AI 이용량</span>
                <span className="font-semibold text-heading">
                  {used} / {limit}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-subtle">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
              </div>
            </div>
            <Button href="/pricing" className="mt-5 w-full">
              요금제 보기
            </Button>
          </Panel>
          <Notice>업로드한 문서와 입력한 내용은 AI 분석을 요청할 때만 AI 서비스(Anthropic Claude)로 전송돼요. API 키는 서버에만 보관돼요.</Notice>
        </aside>
      </div>
    </div>
  );
}
