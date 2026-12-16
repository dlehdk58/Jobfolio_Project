/**
 * 결제·구독 정책 (클라이언트·서버 공통).
 * 금액은 서버(/api/payments/confirm)가 이 값으로 다시 검증하므로, 화면에서 금액을 바꿔도 승인되지 않는다.
 */
export const PREMIUM_PRICE = 9900;
export const PREMIUM_DAYS = 30;
export const REFUND_DAYS = 7;
export const PREMIUM_ORDER_NAME = `Jobfolio Premium ${PREMIUM_DAYS}일 이용권`;

/**
 * 토스페이먼츠 결제위젯 클라이언트 키 (공개 키라 화면에 있어도 된다).
 * 기본값은 토스 문서용 공개 테스트 키 — 실제 돈이 나가지 않는다.
 * 내 상점 키를 쓰려면 Vercel 환경변수 NEXT_PUBLIC_TOSS_CLIENT_KEY 와 TOSS_SECRET_KEY 를 함께 넣는다.
 */
export const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || "test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm";

export const PENDING_PAYMENT_KEY = "jobfolio:pendingPayment";

export function newPremiumOrderId() {
  const rand = Math.random().toString(36).slice(2, 10);
  return `jf_premium_${Date.now().toString(36)}${rand}`;
}

export function isPremiumOrderId(id: unknown): id is string {
  return typeof id === "string" && /^jf_premium_[a-z0-9]{8,40}$/.test(id);
}

export function addDays(iso: string, days: number) {
  return new Date(new Date(iso).getTime() + days * 86_400_000).toISOString();
}

export function isRefundable(approvedAt: string, now = new Date()) {
  return now.getTime() - new Date(approvedAt).getTime() <= REFUND_DAYS * 86_400_000;
}
