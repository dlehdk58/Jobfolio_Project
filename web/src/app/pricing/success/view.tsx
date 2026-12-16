"use client";

import { useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { PENDING_PAYMENT_KEY } from "@/lib/billing";
import type { PaymentRecord } from "@/lib/types";
import { Button, Notice, PageHeader, Panel, Spinner } from "@/components/ui";

type Phase = { kind: "confirming" } | { kind: "done"; payment: PaymentRecord } | { kind: "error"; message: string };

/** 토스 결제창에서 돌아오는 화면: ?paymentKey=&orderId=&amount= → 서버 승인 → 이용권 시작 */
export default function PaymentSuccessPage() {
  const { state, activatePremium } = useStore();
  const [phase, setPhase] = useState<Phase>({ kind: "confirming" });
  const started = useRef(false);

  // 결제창이 붙여 준 주소(?paymentKey=…)는 브라우저에만 있어서 마운트 후 읽는다.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const q = new URLSearchParams(window.location.search);
    const paymentKey = q.get("paymentKey");
    const orderId = q.get("orderId");
    const amount = Number(q.get("amount"));

    // 새로고침 등으로 이미 반영된 주문이면 다시 승인하지 않는다.
    const already = state.payments?.find((p) => p.orderId === orderId);
    if (already) {
      setPhase({ kind: "done", payment: already });
      return;
    }

    const pending = (() => {
      try {
        return JSON.parse(localStorage.getItem(PENDING_PAYMENT_KEY) ?? "null") as { orderId: string; amount: number } | null;
      } catch {
        return null;
      }
    })();
    if (!paymentKey || !orderId || !pending || pending.orderId !== orderId || pending.amount !== amount) {
      setPhase({ kind: "error", message: "이 브라우저에서 시작한 결제 정보와 맞지 않아 승인하지 않았어요. 요금제 화면에서 다시 시도해주세요." });
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/payments/confirm", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ paymentKey, orderId, amount }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error ?? "결제 승인에 실패했어요.");
        const payment: PaymentRecord = {
          paymentKey: json.paymentKey,
          orderId: json.orderId,
          orderName: json.orderName,
          amount: json.amount,
          method: json.method,
          status: "DONE",
          approvedAt: json.approvedAt,
          receiptUrl: json.receiptUrl,
        };
        activatePremium(payment);
        localStorage.removeItem(PENDING_PAYMENT_KEY);
        window.history.replaceState(null, "", "/pricing/success");
        setPhase({ kind: "done", payment });
      } catch (e) {
        setPhase({ kind: "error", message: e instanceof Error ? e.message : "결제 승인에 실패했어요." });
      }
    })();
    // 마운트 시 한 번만 실행한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  return (
    <div>
      <PageHeader title="결제 결과" />
      <Panel className="mx-auto max-w-[560px] p-8">
        {phase.kind === "confirming" && (
          <div className="flex items-center justify-center gap-2 py-10 text-secondary">
            <Spinner /> 결제를 승인하는 중이에요…
          </div>
        )}
        {phase.kind === "error" && (
          <div className="flex flex-col gap-5">
            <Notice tone="error">{phase.message}</Notice>
            <Button href="/pricing" variant="primary">
              요금제로 돌아가기
            </Button>
          </div>
        )}
        {phase.kind === "done" && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <CircleCheck size={28} className="text-primary" />
              <h2 className="t-heading">Premium이 시작됐어요</h2>
            </div>
            <dl className="grid grid-cols-[100px_1fr] gap-y-2 text-[15px]">
              <dt className="text-secondary">상품</dt>
              <dd className="text-heading">{phase.payment.orderName}</dd>
              <dt className="text-secondary">결제 금액</dt>
              <dd className="font-semibold text-heading">{phase.payment.amount.toLocaleString("ko-KR")}원</dd>
              <dt className="text-secondary">결제 수단</dt>
              <dd className="text-heading">{phase.payment.method || "-"}</dd>
              <dt className="text-secondary">이용 기간</dt>
              <dd className="text-heading">
                {state.subscription ? `${new Date(state.subscription.expiresAt).toLocaleDateString("ko-KR")}까지` : "-"}
              </dd>
              <dt className="text-secondary">주문번호</dt>
              <dd className="break-all text-[13px] text-secondary">{phase.payment.orderId}</dd>
            </dl>
            <div className="flex gap-2">
              {phase.payment.receiptUrl && (
                <Button href={phase.payment.receiptUrl} target="_blank" rel="noreferrer" className="flex-1">
                  영수증 보기
                </Button>
              )}
              <Button href="/assistant" variant="primary" className="flex-1">
                AI 지원 도우미 쓰러 가기
              </Button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
