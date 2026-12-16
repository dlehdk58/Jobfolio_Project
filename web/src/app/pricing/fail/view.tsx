"use client";

import { useEffect, useState } from "react";
import { PENDING_PAYMENT_KEY } from "@/lib/billing";
import { Button, Notice, PageHeader, Panel } from "@/components/ui";

/** 토스 결제창에서 실패·취소로 돌아오는 화면: ?code=&message=&orderId= */
export default function PaymentFailPage() {
  const [info, setInfo] = useState<{ code: string; message: string } | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    localStorage.removeItem(PENDING_PAYMENT_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInfo({ code: q.get("code") ?? "", message: q.get("message") ?? "" });
  }, []);

  const canceled = info?.code === "PAY_PROCESS_CANCELED" || info?.code === "USER_CANCEL";

  return (
    <div>
      <PageHeader title="결제 결과" />
      <Panel className="mx-auto flex max-w-[560px] flex-col gap-5 p-8">
        <h2 className="t-heading">{canceled ? "결제를 취소했어요" : "결제하지 못했어요"}</h2>
        <Notice tone={canceled ? "info" : "error"}>
          {canceled ? "결제가 진행되지 않았고, 요금도 청구되지 않았어요." : info?.message || "결제 중 문제가 생겼어요. 다시 시도해주세요."}
          {info?.code && !canceled && <span className="mt-1 block text-[12px] opacity-70">오류 코드: {info.code}</span>}
        </Notice>
        <Button href="/pricing" variant="primary">
          요금제로 돌아가기
        </Button>
      </Panel>
    </div>
  );
}
