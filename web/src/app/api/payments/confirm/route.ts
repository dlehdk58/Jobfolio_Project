import { bad, readJson } from "../../_util";
import { PREMIUM_PRICE, isPremiumOrderId } from "@/lib/billing";
import { summarize, toss, type TossPayment } from "@/server/toss";

/**
 * 결제 승인. 결제창에서 돌아온 paymentKey·orderId·amount 를 검증한 뒤 토스 승인 API 를 호출한다.
 * - 금액은 클라이언트 값이 아니라 서버의 요금표(PREMIUM_PRICE)와 비교한다.
 * - Idempotency-Key 로 같은 주문의 중복 승인을 막고, 이미 승인된 주문은 조회 결과를 돌려준다(새로고침 대비).
 */
export async function POST(req: Request) {
  const b = await readJson<{ paymentKey?: unknown; orderId?: unknown; amount?: unknown }>(req);
  if (!b || typeof b.paymentKey !== "string" || !b.paymentKey || !isPremiumOrderId(b.orderId) || !Number.isInteger(b.amount)) {
    return bad("결제 정보가 올바르지 않아요.");
  }
  if (b.amount !== PREMIUM_PRICE) {
    return Response.json({ error: "주문 금액이 요금제 가격과 달라 승인하지 않았어요.", code: "AMOUNT_MISMATCH" }, { status: 400 });
  }

  const r = await toss<TossPayment>("/v1/payments/confirm", {
    method: "POST",
    body: { paymentKey: b.paymentKey, orderId: b.orderId, amount: b.amount },
    idempotencyKey: `confirm_${b.orderId}`,
  });

  if (!r.ok && r.code === "ALREADY_PROCESSED_PAYMENT") {
    const again = await toss<TossPayment>(`/v1/payments/${encodeURIComponent(b.paymentKey)}`);
    if (again.ok && again.data.orderId === b.orderId && again.data.status === "DONE") {
      return Response.json(summarize(again.data));
    }
  }
  if (!r.ok) return Response.json({ error: r.message, code: r.code }, { status: r.status });
  return Response.json(summarize(r.data));
}
