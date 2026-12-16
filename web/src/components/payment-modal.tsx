"use client";

import { useEffect, useRef, useState } from "react";
import {
  PENDING_PAYMENT_KEY,
  PREMIUM_DAYS,
  PREMIUM_ORDER_NAME,
  PREMIUM_PRICE,
  REFUND_DAYS,
  TOSS_CLIENT_KEY,
  newPremiumOrderId,
} from "@/lib/billing";
import { useStore } from "@/lib/store";
import { Button, Modal, Notice, Spinner } from "./ui";

/* 토스페이먼츠 결제위젯 v2 (https://js.tosspayments.com/v2/standard) 중 이 화면에서 쓰는 부분만 타입으로 둔다. */
type Widgets = {
  setAmount: (a: { currency: "KRW"; value: number }) => Promise<void>;
  renderPaymentMethods: (o: { selector: string; variantKey?: string }) => Promise<unknown>;
  renderAgreement: (o: { selector: string; variantKey?: string }) => Promise<unknown>;
  requestPayment: (o: { orderId: string; orderName: string; successUrl: string; failUrl: string; customerName?: string }) => Promise<void>;
};
type TossPaymentsFn = ((clientKey: string) => { widgets: (o: { customerKey: string }) => Widgets }) & { ANONYMOUS: string };

declare global {
  interface Window {
    TossPayments?: TossPaymentsFn;
  }
}

let sdkPromise: Promise<TossPaymentsFn> | null = null;
function loadSdk() {
  if (window.TossPayments) return Promise.resolve(window.TossPayments);
  sdkPromise ??= new Promise<TossPaymentsFn>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://js.tosspayments.com/v2/standard";
    s.async = true;
    s.onload = () => (window.TossPayments ? resolve(window.TossPayments) : reject(new Error("sdk")));
    s.onerror = () => {
      sdkPromise = null;
      reject(new Error("sdk"));
    };
    document.head.appendChild(s);
  });
  return sdkPromise;
}

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/** 열 때마다 새로 마운트한다: {open && <PaymentModal … />} */
export function PaymentModal({ onClose }: { onClose: () => void }) {
  const { state } = useStore();
  const widgetsRef = useRef<Widgets | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "paying" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const TossPayments = await loadSdk();
        if (cancelled) return;
        const widgets = TossPayments(TOSS_CLIENT_KEY).widgets({ customerKey: TossPayments.ANONYMOUS });
        await widgets.setAmount({ currency: "KRW", value: PREMIUM_PRICE });
        await Promise.all([
          widgets.renderPaymentMethods({ selector: "#jf-pay-methods", variantKey: "DEFAULT" }),
          widgets.renderAgreement({ selector: "#jf-pay-agreement", variantKey: "AGREEMENT" }),
        ]);
        if (cancelled) return;
        widgetsRef.current = widgets;
        setPhase("ready");
      } catch {
        if (cancelled) return;
        setError("결제 화면을 불러오지 못했어요. 네트워크를 확인하고 다시 열어주세요.");
        setPhase("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function pay() {
    const widgets = widgetsRef.current;
    if (!widgets) return;
    const orderId = newPremiumOrderId();
    // 돌아왔을 때 이 브라우저에서 시작한 주문인지, 금액이 같은지 확인하려고 저장해 둔다.
    localStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify({ orderId, amount: PREMIUM_PRICE, createdAt: new Date().toISOString() }));
    setPhase("paying");
    setError("");
    try {
      await widgets.requestPayment({
        orderId,
        orderName: PREMIUM_ORDER_NAME,
        successUrl: `${window.location.origin}/pricing/success`,
        failUrl: `${window.location.origin}/pricing/fail`,
        customerName: state.profile.name || undefined,
      });
    } catch (e) {
      localStorage.removeItem(PENDING_PAYMENT_KEY);
      const err = e as { code?: string; message?: string };
      setPhase("ready");
      if (err.code !== "USER_CANCEL") setError(err.message ?? "결제를 시작하지 못했어요.");
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Premium 결제"
      width={600}
      footer={
        <>
          <Button onClick={onClose}>닫기</Button>
          <Button variant="primary" onClick={pay} disabled={phase !== "ready"}>
            {phase === "paying" ? "결제창 여는 중…" : `${won(PREMIUM_PRICE)} 결제하기`}
          </Button>
        </>
      }
    >
      <div className="mb-4 rounded-card bg-subtle px-5 py-4">
        <div className="flex items-baseline justify-between">
          <p className="text-[15px] font-semibold text-heading">{PREMIUM_ORDER_NAME}</p>
          <p className="text-[20px] font-bold text-heading">{won(PREMIUM_PRICE)}</p>
        </div>
        <ul className="t-caption mt-2 flex list-disc flex-col gap-0.5 pl-4">
          <li>결제일부터 {PREMIUM_DAYS}일 동안 Premium 기능을 이용해요. 자동으로 다시 결제되지 않아요.</li>
          <li>결제일로부터 {REFUND_DAYS}일 이내에는 마이페이지에서 전액 환불받을 수 있어요.</li>
          <li>테스트 결제예요. 실제로 돈이 나가지 않아요.</li>
        </ul>
      </div>
      {phase === "loading" && (
        <div className="flex items-center justify-center gap-2 py-10 text-secondary">
          <Spinner /> 결제 수단을 불러오는 중…
        </div>
      )}
      <div id="jf-pay-methods" />
      <div id="jf-pay-agreement" />
      {error && (
        <div className="mt-3">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
    </Modal>
  );
}
