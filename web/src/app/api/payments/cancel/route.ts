import { bad, readJson } from "../../_util";
import { REFUND_DAYS, isPremiumOrderId, isRefundable } from "@/lib/billing";
import { summarize, toss, type TossPayment } from "@/server/toss";

/**
 * 구독 해지·환불. 환불 가능 여부는 화면이 아니라 서버가 토스의 실제 결제 정보로 판단한다.
 * 정책: Premium 이용권, 결제 완료(DONE) 상태, 결제일로부터 REFUND_DAYS 일 이내 → 전액 환불.
 */
export async function POST(req: Request) {
  const b = await readJson<{ paymentKey?: unknown }>(req);
  if (!b || typeof b.paymentKey !== "string" || !b.paymentKey) return bad("결제 정보가 올바르지 않아요.");

  const found = await toss<TossPayment>(`/v1/payments/${encodeURIComponent(b.paymentKey)}`);
  if (!found.ok) return Response.json({ error: found.message, code: found.code }, { status: found.status });
  const p = found.data;

  if (!isPremiumOrderId(p.orderId)) return bad("Jobfolio 결제가 아니에요.");
  if (p.status === "CANCELED") return Response.json(summarize(p)); // 이미 환불됨
  if (p.status !== "DONE") return bad("환불할 수 있는 결제 상태가 아니에요.");
  if (!p.approvedAt || !isRefundable(p.approvedAt)) {
    return Response.json({ error: `결제일로부터 ${REFUND_DAYS}일이 지나 환불할 수 없어요.`, code: "REFUND_PERIOD_EXPIRED" }, { status: 400 });
  }

  const r = await toss<TossPayment>(`/v1/payments/${encodeURIComponent(b.paymentKey)}/cancel`, {
    method: "POST",
    body: { cancelReason: "고객 요청 구독 해지 (결제 후 7일 이내 전액 환불)" },
    idempotencyKey: `cancel_${p.orderId}`,
  });
  if (!r.ok) return Response.json({ error: r.message, code: r.code }, { status: r.status });
  return Response.json(summarize(r.data));
}
